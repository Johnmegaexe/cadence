import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const outDir = path.resolve(process.cwd(), 'public', 'icons');
fs.mkdirSync(outDir, { recursive: true });

// Precompute CRC32 lookup table
const crcTable = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[i] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePNG(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // filter: None
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }

  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function clamp(v, min = 0, max = 1) {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

// Signed distance to a rounded rectangle centered at (0,0)
function sdRoundedBox(px, py, bx, by, r) {
  const dx = Math.abs(px) - bx + r;
  const dy = Math.abs(py) - by + r;
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
}

// Distance from point P to line segment AB
function sdSegment(px, py, ax, ay, bx, by) {
  const pax = px - ax;
  const pay = py - ay;
  const bax = bx - ax;
  const bay = by - ay;
  const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay));
  return Math.hypot(pax - bax * h, pay - bay * h);
}

// Renders Cadence's crisp squircle icon with an ascending geometric check glyph
function renderIcon(size, { maskable = false, apple = false } = {}) {
  const rgba = Buffer.alloc(size * size * 4);
  const aa = 1.6 / size;

  // Glyph coordinates in normalized [-0.5, 0.5] space
  const scale = maskable ? 0.62 : 0.78;
  const p1 = [-0.21 * scale, 0.01 * scale];
  const p2 = [-0.06 * scale, 0.16 * scale];
  const p3 = [0.24 * scale, -0.15 * scale];
  const stroke = 0.068 * scale;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size;
      const v = (y + 0.5) / size;
      const px = u - 0.5;
      const py = v - 0.5;

      // Squircle alpha (full bleed for maskable & apple-touch-icon)
      let bgAlpha = 1;
      if (!maskable && !apple) {
        const dBox = sdRoundedBox(px, py, 0.46, 0.46, 0.215);
        bgAlpha = 1 - smoothstep(-aa, aa, dBox);
      }

      // Rich deep slate-indigo -> royal cobalt -> luminous cyan-violet glow
      const t = clamp(u * 0.55 + v * 0.55);
      // Base: #0F172A -> #1E3A8A -> #312E81
      let r = 15 + t * (49 - 15);
      let g = 23 + t * (46 - 23);
      let b = 42 + t * (129 - 42);

      // Luminous Antigravity ambient orb top-right
      const orb1 = Math.hypot(u - 0.78, v - 0.22);
      const w1 = Math.exp(-orb1 * orb1 * 6.5);
      r += w1 * (99 - r) * 0.92;
      g += w1 * (102 - g) * 0.92;
      b += w1 * (241 - b) * 0.92;

      // Subtle cyan-blue horizon bloom bottom-left
      const orb2 = Math.hypot(u - 0.22, v - 0.80);
      const w2 = Math.exp(-orb2 * orb2 * 6.0);
      r += w2 * (56 - r) * 0.55;
      g += w2 * (189 - g) * 0.55;
      b += w2 * (248 - b) * 0.55;

      // Soft inner specular arc border for non-maskable icon
      if (!maskable && !apple) {
        const dBox = sdRoundedBox(px, py, 0.452, 0.452, 0.21);
        const borderBand = Math.exp(-Math.pow(dBox / 0.008, 2)) * (1 - v) * 0.28;
        r = r + (255 - r) * borderBand;
        g = g + (255 - g) * borderBand;
        b = b + (255 - b) * borderBand;
      }

      // Faint circular Momentum ring behind the check
      const ringRadius = 0.34 * scale;
      const ringDist = Math.abs(Math.hypot(px, py) - ringRadius) - 0.017 * scale;
      const ringAlpha = (1 - smoothstep(-aa, aa, ringDist)) * 0.32;
      r = r + (224 - r) * ringAlpha;
      g = g + (231 - g) * ringAlpha;
      b = b + (255 - b) * ringAlpha;

      // Crisp geometric check stroke with soft outer glow
      const d1 = sdSegment(px, py, p1[0], p1[1], p2[0], p2[1]);
      const d2 = sdSegment(px, py, p2[0], p2[1], p3[0], p3[1]);
      const dCheck = Math.min(d1, d2) - stroke;

      const glow = Math.exp(-Math.max(dCheck, 0) * 18) * 0.24;
      r = r + (199 - r) * glow;
      g = g + (210 - g) * glow;
      b = b + (254 - b) * glow;

      const checkAlpha = 1 - smoothstep(-aa, aa, dCheck);
      r = r + (255 - r) * checkAlpha;
      g = g + (255 - g) * checkAlpha;
      b = b + (255 - b) * checkAlpha;

      const idx = (y * size + x) * 4;
      rgba[idx] = Math.round(clamp(r, 0, 255));
      rgba[idx + 1] = Math.round(clamp(g, 0, 255));
      rgba[idx + 2] = Math.round(clamp(b, 0, 255));
      rgba[idx + 3] = Math.round(clamp(bgAlpha * 255, 0, 255));
    }
  }

  return encodePNG(size, size, rgba);
}

const targets = [
  { file: 'icon-192.png', size: 192, opts: {} },
  { file: 'icon-512.png', size: 512, opts: {} },
  { file: 'icon-maskable-512.png', size: 512, opts: { maskable: true } },
  { file: 'apple-touch-icon.png', size: 180, opts: { apple: true } },
];

for (const t of targets) {
  const buf = renderIcon(t.size, t.opts);
  const fullPath = path.join(outDir, t.file);
  fs.writeFileSync(fullPath, buf);
  console.log(`Generated ${t.file} (${buf.length} bytes)`);
}
