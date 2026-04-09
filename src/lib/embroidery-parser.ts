/**
 * Embroidery File Parser Utility
 * 
 * Supports:
 * - .DST (Tajima)
 * - .EXP (Melco/Bernina)
 * - .PES (Brother/Baby Lock)
 * - .JEF (Janome)
 */

export interface Stitch {
  x: number;
  y: number;
  type: 'stitch' | 'jump' | 'stop' | 'end';
}

export interface EmbroideryDesign {
  stitches: Stitch[];
  stitchCount: number;
  colorChanges: number;
  width: number;
  height: number;
  metadata?: Record<string, string>;
}

/**
 * Detects format and routes to correct parser
 */
export function detectAndParse(filename: string, buffer: ArrayBuffer): EmbroideryDesign {
  const ext = filename.toLowerCase().split('.').pop();
  
  switch (ext) {
    case 'dst': return parseDST(buffer);
    case 'exp': return parseEXP(buffer);
    case 'pes': return parsePES(buffer);
    case 'jef': return parseJEF(buffer);
    default:
      throw new Error(`Unsupported file format: .${ext}`);
  }
}

/**
 * .DST (Tajima)
 */
export function parseDST(buffer: ArrayBuffer): EmbroideryDesign {
  const data = new Uint8Array(buffer);
  const stitches: Stitch[] = [];
  let x = 0, y = 0, colorChanges = 0;
  let minX = 0, maxX = 0, minY = 0, maxY = 0;

  for (let i = 512; i < data.length - 2; i += 3) {
    const b1 = data[i], b2 = data[i+1], b3 = data[i+2];
    let dx = 0, dy = 0;

    if (b1 & 0x01) dx += 1; if (b1 & 0x02) dx -= 1;
    if (b1 & 0x04) dx += 9; if (b1 & 0x08) dx -= 9;
    if (b1 & 0x80) dy += 1; if (b1 & 0x40) dy -= 1;
    if (b1 & 0x20) dy += 9; if (b1 & 0x10) dy -= 9;
    if (b2 & 0x01) dx += 3; if (b2 & 0x02) dx -= 3;
    if (b2 & 0x04) dx += 27; if (b2 & 0x08) dx -= 27;
    if (b2 & 0x80) dy += 3; if (b2 & 0x40) dy -= 3;
    if (b2 & 0x20) dy += 27; if (b2 & 0x10) dy -= 27;
    if (b3 & 0x04) dx += 81; if (b3 & 0x08) dx -= 81;
    if (b3 & 0x20) dy += 81; if (b3 & 0x10) dy -= 81;

    x += dx; y += dy;
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    minY = Math.min(minY, y); maxY = Math.max(maxY, y);

    let type: Stitch['type'] = 'stitch';
    const status = b3 & 0xF3;
    if (status === 0xF3) { type = 'end'; stitches.push({ x, y, type }); break; }
    else if (status & 0x80) { type = 'stop'; colorChanges++; }
    else if (status & 0x40) { type = 'jump'; }
    stitches.push({ x, y, type });
  }

  return { stitches, stitchCount: stitches.filter(s => s.type === 'stitch').length, colorChanges, width: (maxX - minX) / 10, height: (maxY - minY) / 10 };
}

/**
 * .EXP (Melco)
 */
export function parseEXP(buffer: ArrayBuffer): EmbroideryDesign {
  const data = new Int8Array(buffer);
  const stitches: Stitch[] = [];
  let x = 0, y = 0, colorChanges = 0;
  let minX = 0, maxX = 0, minY = 0, maxY = 0;

  for (let i = 0; i < data.length - 1; i += 2) {
    let dx = data[i];
    let dy = data[i+1];

    if (dx === -128) { // Command prefix 0x80
      const cmd = data[i+1];
      if (cmd === 1) { // Stop/Color change
        colorChanges++;
        stitches.push({ x, y, type: 'stop' });
      } else if (cmd === 4) { // Jump
        // Need next bytes? Usually EXP commands are 2 bytes but can vary.
        // Simple implementation treats 0x80 as command skip.
      }
      continue;
    }

    x += dx; y -= dy; // Invert Y for coord system
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    stitches.push({ x, y, type: 'stitch' });
  }

  return { stitches, stitchCount: stitches.length, colorChanges, width: (maxX - minX) / 10, height: (maxY - minY) / 10 };
}

/**
 * .JEF (Janome)
 */
export function parseJEF(buffer: ArrayBuffer): EmbroideryDesign {
  const data = new Uint8Array(buffer);
  const view = new DataView(buffer);
  
  const stitchOffset = view.getUint32(0, true);
  const colorChanges = view.getUint32(24, true);
  const stitchCount = view.getUint32(28, true);

  const stitches: Stitch[] = [];
  let x = 0, y = 0;
  let minX = 0, maxX = 0, minY = 0, maxY = 0;

  for (let i = 0; i < stitchCount; i++) {
    const offset = stitchOffset + (i * 2);
    if (offset + 1 >= data.length) break;

    let dx = data[offset];
    let dy = data[offset+1];

    if (dx === 0x80) { // Command
      if (dy === 0x01) stitches.push({ x, y, type: 'stop' });
      else if (dy === 0x02) stitches.push({ x, y, type: 'jump' });
      else if (dy === 0x10) break; // End
      continue;
    }

    // Coordinates are signed relative bytes
    const idx = new Int8Array([dx])[0];
    const idy = new Int8Array([dy])[0];

    x += idx; y -= idy;
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    stitches.push({ x, y, type: 'stitch' });
  }

  return { stitches, stitchCount: stitches.length, colorChanges, width: (maxX - minX) / 10, height: (maxY - minY) / 10 };
}

/**
 * .PES (Brother) - Wrapper for PEC
 */
export function parsePES(buffer: ArrayBuffer): EmbroideryDesign {
  const view = new DataView(buffer);
  const pecOffset = view.getUint32(8, true); // Simplified pointer
  return parsePEC(buffer, pecOffset);
}

function parsePEC(buffer: ArrayBuffer, offset: number): EmbroideryDesign {
  const data = new Uint8Array(buffer);
  // PEC block skip header (usually ~48 bytes)
  let i = offset + 48;
  const stitches: Stitch[] = [];
  let x = 0, y = 0, colorChanges = 0;
  let minX = 0, maxX = 0, minY = 0, maxY = 0;

  while (i < data.length - 1) {
    let b1 = data[i++];
    let b2 = data[i++];
    
    if (b1 === 0xFF && b2 === 0x00) break; // End
    if (b1 === 0xFE && b2 === 0xB0) { colorChanges++; stitches.push({ x, y, type: 'stop' }); continue; }

    let dx = b1 > 127 ? b1 - 256 : b1;
    let dy = b2 > 127 ? b2 - 256 : b2;

    x += dx; y -= dy;
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    stitches.push({ x, y, type: 'stitch' });
  }

  return { stitches, stitchCount: stitches.length, colorChanges, width: (maxX - minX) / 10, height: (maxY - minY) / 10 };
}
