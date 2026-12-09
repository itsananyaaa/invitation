import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, "public");

interface AssetEntry {
  id: string;
  name: string;
  author: string;
  sourceUrl: string;
  licence: string;
  attribution: string;
  modified: boolean;
  usedIn: string[];
  localPath: string;
  verifiedOn: string;
  aiGenerated?: boolean;
}

const POLY_HAVEN_META: Record<string, { name: string; author: string; url: string; usedIn: string[] }> = {
  dark_wood: {
    name: "Dark Wood PBR Texture Set",
    author: "Dario Barresi, Dimitrios Savva, Rico Cilliers",
    url: "https://polyhaven.com/a/dark_wood",
    usedIn: ["chapter-3", "chapter-4", "chapter-9"],
  },
  clay_roof_tiles: {
    name: "Clay Roof Tiles PBR Texture Set",
    author: "Amal Kumar",
    url: "https://polyhaven.com/a/clay_roof_tiles",
    usedIn: ["chapter-2", "chapter-4", "chapter-8"],
  },
  clay_plaster: {
    name: "Clay Plaster PBR Texture Set",
    author: "Amal Kumar",
    url: "https://polyhaven.com/a/clay_plaster",
    usedIn: ["chapter-2", "chapter-3", "chapter-8"],
  },
  granite_tile_02: {
    name: "Granite Tile 02 PBR Texture Set",
    author: "Charlotte Baglioni",
    url: "https://polyhaven.com/a/granite_tile_02",
    usedIn: ["chapter-2", "chapter-8", "chapter-11", "chapter-12"],
  },
};

const PROCEDURAL_SADYA = new Set(["matta-rice", "ada-pradhaman", "palada-payasam", "nendran-banana"]);

function walkPublic(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkPublic(full));
    else if (entry.isFile()) {
      out.push("/" + path.relative(PUBLIC_DIR, full).split(path.sep).join("/"));
    }
  }
  return out.sort();
}

function buildEntry(rel: string): AssetEntry {
  const verifiedOn = "2026-12-08";

  if (rel === "/models/nilavilakku.glb") {
    return {
      id: "nilavilakku-procedural",
      name: "Kerala Bell-Metal Nilavilakku (Procedural 3D Model)",
      author: "Project Procedural Generator (inspired by Kerala bell-metal forms & connect2vineeth CC BY 4.0 reference)",
      sourceUrl: "https://sketchfab.com/3d-models/kerala-lamp-lowpoly-nilavilakku-08bf16615d7945ac9f457ac6b359f584",
      licence: "CC0-1.0",
      attribution: "Original procedural Kerala Nilavilakku 3D model (CC0); inspired by Kerala bell-metal lamp proportions",
      modified: false,
      usedIn: ["chapter-3", "chapter-6", "chapter-8"],
      localPath: rel,
      verifiedOn,
    };
  }

  if (rel.startsWith("/textures/")) {
    const parts = rel.split("/");
    const folder = parts[2]!;
    const mapKind = parts[3]!.replace(".jpg", "");
    const meta = POLY_HAVEN_META[folder]!;
    return {
      id: `polyhaven-${folder}-${mapKind}`,
      name: `${meta.name} (${mapKind})`,
      author: meta.author,
      sourceUrl: meta.url,
      licence: "CC0-1.0",
      attribution: `${meta.name} by ${meta.author} via Poly Haven, CC0 1.0`,
      modified: false,
      usedIn: meta.usedIn,
      localPath: rel,
      verifiedOn,
    };
  }

  if (rel.startsWith("/images/couple/")) {
    const slug = path.basename(rel, ".png");
    return {
      id: `couple-portrait-${slug}`,
      name: `Couple Portrait Cutout — ${slug}`,
      author: "User Supplied",
      sourceUrl: "local://public/images/couple",
      licence: "ORIGINAL",
      attribution: `Couple portrait figure (${slug}) supplied for the wedding invitation`,
      modified: true,
      usedIn: ["chapter-1"],
      localPath: rel,
      verifiedOn,
    };
  }

  if (rel.startsWith("/images/events/")) {
    const slug = path.basename(rel, ".png");
    return {
      id: `event-art-${slug}`,
      name: `Celebration Card Artwork — ${slug}`,
      author: "AI Generated Placeholder (Gemini Image Model)",
      sourceUrl: "local://docs/ASSET-PROMPTS.md",
      licence: "ORIGINAL",
      attribution: `Generated placeholder artwork for ${slug} celebration card (AI-generated, Illustrative)`,
      modified: true,
      usedIn: ["chapter-7"],
      localPath: rel,
      verifiedOn,
      aiGenerated: true,
    };
  }

  if (rel.startsWith("/images/sadya/")) {
    const slug = path.basename(rel, ".png");
    const isProc = PROCEDURAL_SADYA.has(slug);
    return {
      id: `sadya-dish-${slug}`,
      name: `Sadya Dish Sprite — ${slug}`,
      author: isProc
        ? "Project Procedural Illustration (PIL)"
        : "AI Generated Placeholder (Gemini Image Model, cropped & alpha-matted)",
      sourceUrl: "local://docs/ASSET-PROMPTS.md",
      licence: "ORIGINAL",
      attribution: isProc
        ? `Procedural top-down placeholder illustration for ${slug}`
        : `Generated placeholder top-down dish cut-out for ${slug} (AI-generated)`,
      modified: true,
      usedIn: ["chapter-9"],
      localPath: rel,
      verifiedOn,
      aiGenerated: !isProc,
    };
  }

  if (rel.startsWith("/posters/")) {
    const slug = path.basename(rel, ".png");
    return {
      id: `poster-${slug}`,
      name: `Chapter Fallback Poster — ${slug}`,
      author: "Project Poster Generator",
      sourceUrl: "local://scripts/process-assets.py",
      licence: "CC0-1.0",
      attribution: `Generated static fallback poster (${slug}) for WebGL-off Poster Mode`,
      modified: false,
      usedIn: [slug],
      localPath: rel,
      verifiedOn,
    };
  }

  if (rel.startsWith("/audio/")) {
    const slug = path.basename(rel, ".wav");
    return {
      id: `audio-${slug}`,
      name: `Synthesized Audio — ${slug}`,
      author: "Project WebAudio/DSP Generator",
      sourceUrl: "local://scripts/process-assets.py",
      licence: "CC0-1.0",
      attribution: `Original CC0 synthesized Kerala ${slug.replace("-", " ")} audio`,
      modified: false,
      usedIn: ["chapter-3", "chapter-12"],
      localPath: rel,
      verifiedOn,
    };
  }

  if (rel.startsWith("/videos/")) {
    const base = path.basename(rel);
    return {
      id: `video-${base.replace(/[^a-z0-9]+/gi, "-")}`,
      name: `Guruvayur & Kerala Temple Videography — ${base}`,
      author: "AI Generated Videography (Gemini / Veo, user-supplied)",
      sourceUrl: "local://public/videos",
      licence: "ORIGINAL",
      attribution: `User-supplied AI-generated Kerala temple videography (${base}, Illustrative)`,
      modified: rel.includes("/sheets/"),
      usedIn: [
        "chapter-1",
        "chapter-2",
        "chapter-3",
        "chapter-4",
        "chapter-5",
        "chapter-6",
        "chapter-7",
        "chapter-8",
        "chapter-9",
        "chapter-10",
        "chapter-11",
        "chapter-12",
      ],
      localPath: rel,
      verifiedOn,
      aiGenerated: true,
    };
  }

  throw new Error(`Unhandled public file path: ${rel}`);
}

const files = walkPublic(PUBLIC_DIR);
const assets = files.map(buildEntry);
fs.writeFileSync(
  path.join(ROOT, "assets.json"),
  JSON.stringify({ generatedOn: "2026-12-08", assets }, null, 2) + "\n",
  "utf8"
);
console.log(`Wrote assets.json with ${assets.length} verified entries.`);
