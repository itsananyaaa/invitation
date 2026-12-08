"use client";

import * as THREE from "three";

/**
 * Generates procedural Kerala kasavu cloth texture (cream cotton + antique gold zari border).
 */
export function createKasavuTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  // Cream cotton base
  ctx.fillStyle = "#FFF8E9";
  ctx.fillRect(0, 0, 512, 512);

  // Subtle woven cotton grain
  ctx.strokeStyle = "rgba(217, 197, 160, 0.25)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 512; i += 4) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Top & bottom gold zari bands
  ctx.fillStyle = "#C49A45";
  ctx.fillRect(0, 18, 512, 26);
  ctx.fillRect(0, 468, 512, 26);

  ctx.fillStyle = "#E6C98A";
  ctx.fillRect(0, 24, 512, 6);
  ctx.fillRect(0, 482, 512, 6);

  // Repeating miniature temple-lamp / mango motif along border
  ctx.fillStyle = "#8C6520";
  for (let x = 16; x < 512; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 44);
    ctx.lineTo(x + 8, 56);
    ctx.lineTo(x - 8, 56);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x, 468);
    ctx.lineTo(x + 8, 456);
    ctx.lineTo(x - 8, 456);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Generates procedural soft additive flame sprite texture (zero external image needed).
 */
export function createFlameGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  grad.addColorStop(0.0, "rgba(255, 248, 220, 1.0)");
  grad.addColorStop(0.25, "rgba(255, 198, 92, 0.85)");
  grad.addColorStop(0.6, "rgba(218, 120, 32, 0.25)");
  grad.addColorStop(1.0, "rgba(218, 120, 32, 0.0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates procedural banana leaf albedo + vein bump texture.
 */
export function createBananaLeafTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = 1024;
  colorCanvas.height = 512;
  const cctx = colorCanvas.getContext("2d")!;

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = 1024;
  bumpCanvas.height = 512;
  const bctx = bumpCanvas.getContext("2d")!;

  // Rich tropical Kerala plantain green
  const bg = cctx.createLinearGradient(0, 0, 0, 512);
  bg.addColorStop(0, "#3D6A34");
  bg.addColorStop(0.48, "#2F5829");
  bg.addColorStop(0.5, "#5A8644");
  bg.addColorStop(0.52, "#2F5829");
  bg.addColorStop(1, "#3B6632");
  cctx.fillStyle = bg;
  cctx.fillRect(0, 0, 1024, 512);

  bctx.fillStyle = "#808080";
  bctx.fillRect(0, 0, 1024, 512);

  // Central midrib
  cctx.fillStyle = "#6C994E";
  cctx.fillRect(0, 248, 1024, 16);
  bctx.fillStyle = "#F0F0F0";
  bctx.fillRect(0, 248, 1024, 16);

  // Parallel lateral veins radiating slightly toward narrow left tip
  for (let x = 20; x < 1024; x += 14) {
    cctx.strokeStyle = "rgba(116, 158, 84, 0.35)";
    cctx.lineWidth = 2;
    bctx.strokeStyle = "rgba(210, 210, 210, 0.5)";
    bctx.lineWidth = 2;

    cctx.beginPath();
    cctx.moveTo(x, 250);
    cctx.quadraticCurveTo(x - 16, 130, x - 34, 8);
    cctx.stroke();

    cctx.beginPath();
    cctx.moveTo(x, 262);
    cctx.quadraticCurveTo(x - 16, 382, x - 34, 504);
    cctx.stroke();

    bctx.beginPath();
    bctx.moveTo(x, 250);
    bctx.quadraticCurveTo(x - 16, 130, x - 34, 8);
    bctx.stroke();

    bctx.beginPath();
    bctx.moveTo(x, 262);
    bctx.quadraticCurveTo(x - 16, 382, x - 34, 504);
    bctx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  return { map, bumpMap };
}
