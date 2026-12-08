import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

/**
 * Extracts crisp 4x4 WebP sprite sheets (96 frames per clip = 6 sheets)
 * from MP4 clips using system Chrome's H.264 decoder so scroll scrubbing
 * runs at instant 60fps forward and backward on every browser/device.
 */

const CLIPS = ["clip1", "clip2", "clip3"];
const FRAMES_PER_CLIP = 96;
const COLS = 4;
const ROWS = 4;
const CELL_W = 640;
const CELL_H = 360;

async function main() {
  const outDir = path.join(process.cwd(), "public", "videos", "sheets");
  fs.mkdirSync(outDir, { recursive: true });

  // Serve public/videos on an ephemeral local HTTP server for Chrome
  const http = await import("node:http");
  const server = http.createServer((req, res) => {
    if ((req.url || "").startsWith("/extractor")) {
      const clip = new URL("http://x" + req.url).searchParams.get("clip") || "clip1";
      res.writeHead(200, { "Content-Type": "text/html" });
      res.end(`<html><body style="margin:0;background:#000"><video id="v" src="/videos/${clip}.mp4" muted playsinline preload="auto"></video></body></html>`);
      return;
    }
    const filePath = path.join(process.cwd(), "public", (req.url || "/").replace(/^\//, ""));
    if (!fs.existsSync(filePath)) {
      res.writeHead(404);
      res.end();
      return;
    }
    const stat = fs.statSync(filePath);
    const range = req.headers.range;
    if (range) {
      const [s, e] = range.replace(/bytes=/, "").split("-");
      const start = parseInt(s, 10);
      const end = e ? parseInt(e, 10) : stat.size - 1;
      res.writeHead(206, {
        "Content-Range": `bytes ${start}-${end}/${stat.size}`,
        "Accept-Ranges": "bytes",
        "Content-Length": end - start + 1,
        "Content-Type": "video/mp4",
      });
      fs.createReadStream(filePath, { start, end }).pipe(res);
    } else {
      res.writeHead(200, {
        "Content-Length": stat.size,
        "Content-Type": "video/mp4",
      });
      fs.createReadStream(filePath).pipe(res);
    }
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = server.address().port;

  const browser = await chromium.launch({
    executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    headless: true,
  });

  try {
    const page = await browser.newPage();

    for (const clip of CLIPS) {
      console.log(`Extracting ${FRAMES_PER_CLIP} frames for ${clip}...`);
      await page.goto(`http://127.0.0.1:${port}/extractor?clip=${clip}`, {
        waitUntil: "domcontentloaded",
      });

      const sheetDataUrls = await page.evaluate(
        async ({ totalFrames, cols, rows, cw, ch }) => {
          const video = document.getElementById("v");
          await new Promise((res, rej) => {
            if (video.readyState >= 2) return res();
            video.onloadeddata = res;
            video.onerror = rej;
          });

          const dur = video.duration;
          const perSheet = cols * rows;
          const numSheets = Math.ceil(totalFrames / perSheet);
          const canvas = document.createElement("canvas");
          canvas.width = cols * cw;
          canvas.height = rows * ch;
          const ctx = canvas.getContext("2d");

          // Crop out the bottom-right AI generator sparkle completely (keep exact 16:9 ratio)
          const vw = video.videoWidth;
          const vh = video.videoHeight;
          const cropX = vw * 0.04;
          const cropY = vh * 0.03;
          const cropW = vw * 0.84;
          const cropH = vh * 0.84;

          const out = [];
          let frameIdx = 0;

          for (let s = 0; s < numSheets; s++) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            for (let cell = 0; cell < perSheet && frameIdx < totalFrames; cell++) {
              const t = (frameIdx / (totalFrames - 1)) * Math.max(0.1, dur - 0.05);
              await new Promise((res) => {
                const onSeeked = () => {
                  video.removeEventListener("seeked", onSeeked);
                  res();
                };
                video.addEventListener("seeked", onSeeked);
                video.currentTime = t;
              });
              const col = cell % cols;
              const row = Math.floor(cell / cols);
              ctx.drawImage(video, cropX, cropY, cropW, cropH, col * cw, row * ch, cw, ch);
              frameIdx++;
            }
            out.push(canvas.toDataURL("image/webp", 0.84));
          }
          return out;
        },
        {
          totalFrames: FRAMES_PER_CLIP,
          cols: COLS,
          rows: ROWS,
          cw: CELL_W,
          ch: CELL_H,
        }
      );

      sheetDataUrls.forEach((dataUrl, idx) => {
        const base64 = dataUrl.replace(/^data:image\/webp;base64,/, "");
        const outPath = path.join(outDir, `${clip}-${idx}.webp`);
        fs.writeFileSync(outPath, Buffer.from(base64, "base64"));
        const kb = Math.round(fs.statSync(outPath).size / 1024);
        console.log(`  Wrote ${clip}-${idx}.webp (${kb} KB)`);
      });
    }
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
