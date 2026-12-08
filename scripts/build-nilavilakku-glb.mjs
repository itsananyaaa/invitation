import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";

/**
 * Generates an original procedural Kerala bell-metal Nilavilakku GLB model
 * (pedestal base, fluted stem, oil bowl with 5 distinct wick spouts, and kalasam finial)
 * using pure glTF 2.0 binary serialization, then optimized with @gltf-transform/cli.
 */

function mergeGeometries(geos) {
  let totalVerts = 0;
  let totalIndices = 0;
  for (const g of geos) {
    const pos = g.getAttribute("position");
    totalVerts += pos.count;
    totalIndices += g.index ? g.index.count : pos.count;
  }

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const indices = new Uint32Array(totalIndices);

  let vOffset = 0;
  let iOffset = 0;

  for (const g of geos) {
    const nonIndexed = g.index ? g : g;
    const pos = nonIndexed.getAttribute("position");
    const norm = nonIndexed.getAttribute("normal");
    positions.set(pos.array, vOffset * 3);
    if (norm) {
      normals.set(norm.array, vOffset * 3);
    }
    if (nonIndexed.index) {
      const idx = nonIndexed.index.array;
      for (let i = 0; i < idx.length; i++) {
        indices[iOffset + i] = idx[i] + vOffset;
      }
      iOffset += idx.length;
    } else {
      for (let i = 0; i < pos.count; i++) {
        indices[iOffset + i] = vOffset + i;
      }
      iOffset += pos.count;
    }
    vOffset += pos.count;
  }

  return { positions, normals, indices };
}

function buildNilavilakkuGeometry() {
  const parts = [];

  // Lathe profile for classic Kerala Nilavilakku (base -> fluted stem -> lower bowl -> upper collar -> kalasam finial)
  const profile = [
    [0.0, 0.0],
    [0.36, 0.0],
    [0.36, 0.045],
    [0.31, 0.075],
    [0.24, 0.11],
    [0.14, 0.16],
    [0.085, 0.22],
    [0.072, 0.42],
    [0.095, 0.46],
    [0.068, 0.50],
    [0.062, 0.78],
    [0.095, 0.84],
    [0.07, 0.88],
    // Oil bowl (Thattu)
    [0.14, 0.93],
    [0.28, 0.98],
    [0.33, 1.03],
    [0.29, 1.05],
    [0.12, 1.00],
    // Upper kalasam finial
    [0.068, 1.06],
    [0.082, 1.13],
    [0.055, 1.21],
    [0.072, 1.26],
    [0.036, 1.35],
    [0.012, 1.44],
    [0.0, 1.48],
  ].map(([r, y]) => new THREE.Vector2(r, y));

  const mainLathe = new THREE.LatheGeometry(profile, 28);
  mainLathe.computeVertexNormals();
  parts.push(mainLathe);

  // Five distinct radiating wick spouts around the oil bowl (for 5-wick lighting)
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const spout = new THREE.ConeGeometry(0.038, 0.11, 10);
    spout.rotateZ(-Math.PI / 2.3);
    spout.rotateY(-angle);
    spout.translate(Math.cos(angle) * 0.31, 1.03, Math.sin(angle) * 0.31);
    spout.computeVertexNormals();
    parts.push(spout);
  }

  return mergeGeometries(parts);
}

function writeGLB({ positions, normals, indices }, outPath) {
  const posBytes = Buffer.from(positions.buffer);
  const normBytes = Buffer.from(normals.buffer);
  const idxBytes = Buffer.from(indices.buffer);

  const binLen = posBytes.byteLength + normBytes.byteLength + idxBytes.byteLength;
  const binPad = (4 - (binLen % 4)) % 4;
  const binBuffer = Buffer.concat([posBytes, normBytes, idxBytes, Buffer.alloc(binPad)]);

  let minX = Infinity,
    minY = Infinity,
    minZ = Infinity;
  let maxX = -Infinity,
    maxY = -Infinity,
    maxZ = -Infinity;
  for (let i = 0; i < positions.length; i += 3) {
    minX = Math.min(minX, positions[i]);
    minY = Math.min(minY, positions[i + 1]);
    minZ = Math.min(minZ, positions[i + 2]);
    maxX = Math.max(maxX, positions[i]);
    maxY = Math.max(maxY, positions[i + 1]);
    maxZ = Math.max(maxZ, positions[i + 2]);
  }

  const gltf = {
    asset: { version: "2.0", generator: "smrithi-ved-procedural-nilavilakku" },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0, name: "Nilavilakku" }],
    materials: [
      {
        name: "KeralaBellMetalBrass",
        pbrMetallicRoughness: {
          baseColorFactor: [0.769, 0.604, 0.271, 1.0],
          metallicFactor: 0.92,
          roughnessFactor: 0.36,
        },
      },
    ],
    meshes: [
      {
        name: "NilavilakkuMesh",
        primitives: [
          {
            attributes: { POSITION: 0, NORMAL: 1 },
            indices: 2,
            material: 0,
          },
        ],
      },
    ],
    buffers: [{ byteLength: binBuffer.byteLength }],
    bufferViews: [
      { buffer: 0, byteOffset: 0, byteLength: posBytes.byteLength, target: 34962 },
      {
        buffer: 0,
        byteOffset: posBytes.byteLength,
        byteLength: normBytes.byteLength,
        target: 34962,
      },
      {
        buffer: 0,
        byteOffset: posBytes.byteLength + normBytes.byteLength,
        byteLength: idxBytes.byteLength,
        target: 34963,
      },
    ],
    accessors: [
      {
        bufferView: 0,
        componentType: 5126,
        count: positions.length / 3,
        type: "VEC3",
        min: [minX, minY, minZ],
        max: [maxX, maxY, maxZ],
      },
      {
        bufferView: 1,
        componentType: 5126,
        count: normals.length / 3,
        type: "VEC3",
      },
      {
        bufferView: 2,
        componentType: 5125,
        count: indices.length,
        type: "SCALAR",
      },
    ],
  };

  const jsonStr = JSON.stringify(gltf);
  const jsonPad = (4 - (Buffer.byteLength(jsonStr) % 4)) % 4;
  const jsonBuffer = Buffer.from(jsonStr + " ".repeat(jsonPad), "utf8");

  const totalLength = 12 + 8 + jsonBuffer.byteLength + 8 + binBuffer.byteLength;
  const header = Buffer.alloc(12);
  header.writeUInt32LE(0x46546c67, 0); // glTF
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(totalLength, 8);

  const jsonHeader = Buffer.alloc(8);
  jsonHeader.writeUInt32LE(jsonBuffer.byteLength, 0);
  jsonHeader.writeUInt32LE(0x4e4f534a, 4);

  const binHeader = Buffer.alloc(8);
  binHeader.writeUInt32LE(binBuffer.byteLength, 0);
  binHeader.writeUInt32LE(0x004e4942, 4);

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, Buffer.concat([header, jsonHeader, jsonBuffer, binHeader, binBuffer]));
  console.log(`Wrote GLB (${totalLength} bytes): ${outPath}`);
}

const geo = buildNilavilakkuGeometry();
writeGLB(geo, path.join(process.cwd(), "public", "models", "nilavilakku.glb"));
