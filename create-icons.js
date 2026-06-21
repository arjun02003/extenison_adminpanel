import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Minimal valid PNG headers
const createMinimalPNG = (width, height, color = { r: 79, g: 70, b: 229 }) => {
  // Minimal PNG structure
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), // PNG signature
    // IHDR chunk
    Buffer.from([0, 0, 0, 13]), // chunk length
    Buffer.from('IHDR'),
    Buffer.from([
      (width >> 24) & 0xFF, (width >> 16) & 0xFF, (width >> 8) & 0xFF, width & 0xFF,
      (height >> 24) & 0xFF, (height >> 16) & 0xFF, (height >> 8) & 0xFF, height & 0xFF,
      8, 2, 0, 0, 0
    ]),
    Buffer.from([0x90, 0x77, 0x53, 0xDE]), // CRC
    // IDAT chunk (minimal data)
    Buffer.from([0, 0, 0, 12]),
    Buffer.from('IDAT'),
    Buffer.from([0x78, 0x9c, 0x62, 0xf8, 0xcf, 0xc0, 0x00, 0x00, 0x03, 0x01, 0x01, 0x00]),
    Buffer.from([0x18, 0xdd, 0x8d, 0xb4]), // CRC
    // IEND chunk
    Buffer.from([0, 0, 0, 0]),
    Buffer.from('IEND'),
    Buffer.from([0xae, 0x42, 0x60, 0x82])
  ]);
  return png;
};

const publicDir = path.join(__dirname, 'public');

// Create icons
const icons = [
  { name: 'icon-192.png', size: 192 },
  { name: 'icon-192-maskable.png', size: 192 },
  { name: 'icon-512.png', size: 512 },
  { name: 'icon-512-maskable.png', size: 512 }
];

icons.forEach(icon => {
  const filePath = path.join(publicDir, icon.name);
  const pngBuffer = createMinimalPNG(icon.size, icon.size);
  fs.writeFileSync(filePath, pngBuffer);
  console.log(`✓ Created ${icon.name}`);
});

// Create screenshots
const screenshots = [
  { name: 'screenshot-1.png', width: 540, height: 720 },
  { name: 'screenshot-2.png', width: 1280, height: 720 }
];

screenshots.forEach(screenshot => {
  const filePath = path.join(publicDir, screenshot.name);
  const pngBuffer = createMinimalPNG(screenshot.width, screenshot.height);
  fs.writeFileSync(filePath, pngBuffer);
  console.log(`✓ Created ${screenshot.name}`);
});

console.log('All PWA assets created successfully!');


