import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

/**
 * Extracts 240 full-resolution native 720p (1280x720) frames from the 40-second
 * continuous master video into 60 2x2 HD WebP sprite sheets (master-00..59.webp),
 * automatically detecting and cleanly harmonically inpainting the Gemini sparkle
 * watermark without cropping any architectural or Sadya detail.
 */

const SOURCE_MP4 = "master-journey.mp4";
const TOTAL_FRAMES = 240;
const COLS = 2;
const ROWS = 2;
const CELL_W = 1280;
const CELL_H = 720;

async function main() {
  const outDir = path.join(process.cwd(), "public", "videos", "sheets");
  fs.mkdirSync(outDir, { recursive: true });

  // Clean out old partial clip sheets
  for (const name of fs.readdirSync(outDir)) {
    if (name.endsWith(".webp")) {
      fs.unlinkSync(path.join(outDir, name));
    }
  }

  const http = await import("node:http");
  const server = http.createServer((req, res) => {
    if ((req.url || "").startsWith("/extractor")) {
      res.writeHead(200, { "Content-Type": "text/html" });
      res.end(
        `<html><body style="margin:0;background:#000"><video id="v" src="/videos/${SOURCE_MP4}" muted playsinline preload="auto"></video></body></html>`
      );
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
    console.log(`Extracting ${TOTAL_FRAMES} full-HD (1280x720) frames from ${SOURCE_MP4}...`);
    await page.goto(`http://127.0.0.1:${port}/extractor`, { waitUntil: "domcontentloaded" });

    // Initialize video & build exact watermark inpaint mask from dark frames in the video
    await page.evaluate(
      async ({ totalFrames, cols, rows, cw, ch }) => {
        const video = document.getElementById("v");
        await new Promise((res, rej) => {
          if (video.readyState >= 2) return res();
          video.onloadeddata = res;
          video.onerror = rej;
        });

        const dur = video.duration;
        const vw = video.videoWidth;
        const vh = video.videoHeight;

        const work = document.createElement("canvas");
        work.width = vw;
        work.height = vh;
        const wctx = work.getContext("2d", { willReadFrequently: true });

        // Tight bounding box around the bottom-right Gemini sparkle
        const bx = Math.round(vw * 0.876); // ~1122 on 1280
        const by = Math.round(vh * 0.775); // ~558 on 720
        const bw = Math.round(vw * 0.0625); // 80 on 1280
        const bh = Math.round(vh * 0.111); // 80 on 720

        const minLum = new Float32Array(bw * bh).fill(255);
        for (let k = 0; k < 28; k++) {
          const t = 1.0 + (k / 27) * (dur - 1.2);
          await new Promise((res) => {
            const onSeek = () => {
              video.removeEventListener("seeked", onSeek);
              res();
            };
            video.addEventListener("seeked", onSeek);
            video.currentTime = t;
          });
          wctx.drawImage(video, 0, 0, vw, vh);
          const d = wctx.getImageData(bx, by, bw, bh).data;
          for (let i = 0; i < bw * bh; i++) {
            const lum = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3;
            if (lum < minLum[i]) minLum[i] = lum;
          }
        }

        const borderVals = [];
        for (let y = 0; y < bh; y++) {
          for (let x = 0; x < bw; x++) {
            if (x < 6 || x >= bw - 6 || y < 6 || y >= bh - 6) borderVals.push(minLum[y * bw + x]);
          }
        }
        borderVals.sort((a, b) => a - b);
        const bgFloor = borderVals[Math.floor(borderVals.length * 0.5)] || 7;

        const rawMask = new Uint8Array(bw * bh);
        for (let y = 4; y < bh - 4; y++) {
          for (let x = 4; x < bw - 4; x++) {
            if (minLum[y * bw + x] - bgFloor > 9) rawMask[y * bw + x] = 1;
          }
        }

        const maskList = [];
        for (let y = 3; y < bh - 3; y++) {
          for (let x = 3; x < bw - 3; x++) {
            let hit = false;
            for (let oy = -2; oy <= 2 && !hit; oy++) {
              for (let ox = -2; ox <= 2; ox++) {
                if (ox * ox + oy * oy <= 3 && rawMask[(y + oy) * bw + (x + ox)]) {
                  hit = true;
                  break;
                }
              }
            }
            if (hit) maskList.push([x, y]);
          }
        }

        const sheetCanvas = document.createElement("canvas");
        sheetCanvas.width = cols * cw;
        sheetCanvas.height = rows * ch;
        const sctx = sheetCanvas.getContext("2d");

        window.__extractSheet = async (sheetIdx) => {
          const perSheet = cols * rows;
          sctx.clearRect(0, 0, sheetCanvas.width, sheetCanvas.height);

          for (let cell = 0; cell < perSheet; cell++) {
            const frameIdx = sheetIdx * perSheet + cell;
            if (frameIdx >= totalFrames) break;
            const t = (frameIdx / (totalFrames - 1)) * Math.max(0.1, dur - 0.05);
            await new Promise((res) => {
              const onSeek = () => {
                video.removeEventListener("seeked", onSeek);
                res();
              };
              video.addEventListener("seeked", onSeek);
              video.currentTime = t;
            });

            wctx.drawImage(video, 0, 0, vw, vh);
            if (maskList.length > 0) {
              const img = wctx.getImageData(bx, by, bw, bh);
              const d = img.data;
              const rArr = new Float32Array(bw * bh);
              const gArr = new Float32Array(bw * bh);
              const bArr = new Float32Array(bw * bh);
              for (let i = 0; i < bw * bh; i++) {
                rArr[i] = d[i * 4];
                gArr[i] = d[i * 4 + 1];
                bArr[i] = d[i * 4 + 2];
              }
              const omega = 1.65;
              for (let iter = 0; iter < 80; iter++) {
                for (let k = 0; k < maskList.length; k++) {
                  const [x, y] = maskList[k];
                  const i = y * bw + x;
                  rArr[i] += omega * ((rArr[i - 1] + rArr[i + 1] + rArr[i - bw] + rArr[i + bw]) * 0.25 - rArr[i]);
                  gArr[i] += omega * ((gArr[i - 1] + gArr[i + 1] + gArr[i - bw] + gArr[i + bw]) * 0.25 - gArr[i]);
                  bArr[i] += omega * ((bArr[i - 1] + bArr[i + 1] + bArr[i - bw] + bArr[i + bw]) * 0.25 - bArr[i]);
                }
              }
              for (let k = 0; k < maskList.length; k++) {
                const [x, y] = maskList[k];
                const i = y * bw + x;
                const grain = ((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1) * 3 - 1.5;
                d[i * 4] = Math.max(0, Math.min(255, Math.round(rArr[i] + grain)));
                d[i * 4 + 1] = Math.max(0, Math.min(255, Math.round(gArr[i] + grain)));
                d[i * 4 + 2] = Math.max(0, Math.min(255, Math.round(bArr[i] + grain)));
              }
              wctx.putImageData(img, bx, by);
            }

            const col = cell % cols;
            const row = Math.floor(cell / cols);
            sctx.drawImage(work, 0, 0, vw, vh, col * cw, row * ch, cw, ch);
          }

          return sheetCanvas.toDataURL("image/webp", 0.92);
        };
      },
      { totalFrames: TOTAL_FRAMES, cols: COLS, rows: ROWS, cw: CELL_W, ch: CELL_H }
    );

    const numSheets = Math.ceil(TOTAL_FRAMES / (COLS * ROWS));
    for (let s = 0; s < numSheets; s++) {
      const dataUrl = await page.evaluate((idx) => window.__extractSheet(idx), s);
      const base64 = dataUrl.replace(/^data:image\/webp;base64,/, "");
      const pad = String(s).padStart(2, "0");
      const outPath = path.join(outDir, `master-${pad}.webp`);
      fs.writeFileSync(outPath, Buffer.from(base64, "base64"));
      if (s % 10 === 0 || s === numSheets - 1) {
        const kb = Math.round(fs.statSync(outPath).size / 1024);
        console.log(`  Wrote master-${pad}.webp (${kb} KB)`);
      }
    }
    console.log(`Done! Extracted ${numSheets} HD WebP sheets.`);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
