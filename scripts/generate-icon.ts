const sharp = require('sharp')
const { join } = require('path')

const SIZES = [256, 512]
const OUTPUT_DIR = join(__dirname, '..', 'resources')

async function generateIcon(size: number): Promise<void> {
  const svg = `
    <svg width="${size}" height="${size}" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
        </linearGradient>
        <linearGradient id="cap" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" style="stop-color:#ffffff;stop-opacity:0.95" />
          <stop offset="100%" style="stop-color:#f0e6ff;stop-opacity:0.95" />
        </linearGradient>
        <filter id="shadow" x="-10%" y="-10%" width="130%" height="130%">
          <feDropShadow dx="0" dy="4" stdDeviation="8" flood-color="#000000" flood-opacity="0.3"/>
        </filter>
      </defs>

      <!-- Background circle -->
      <circle cx="256" cy="256" r="240" fill="url(#bg)" />

      <!-- Decorative circles -->
      <circle cx="156" cy="176" r="40" fill="white" opacity="0.1" />
      <circle cx="380" cy="350" r="30" fill="white" opacity="0.08" />
      <circle cx="350" cy="130" r="20" fill="white" opacity="0.06" />

      <!-- Graduation cap -->
      <g transform="translate(256, 220)" filter="url(#shadow)">
        <!-- Cap base -->
        <path d="M-100,20 L-100,0 L100,0 L100,20 L80,20 L80,5 L-80,5 L-80,20 Z" fill="url(#cap)" />
        <!-- Cap top board -->
        <path d="M-120,-10 L0,-50 L120,-10 L100,0 L0,-30 L-100,0 Z" fill="url(#cap)" />
        <!-- Tassel -->
        <path d="M110,-10 Q140,20 120,50 Q115,60 120,75 Q125,85 118,90" fill="none" stroke="url(#cap)" stroke-width="6" stroke-linecap="round"/>
        <circle cx="118" cy="92" r="8" fill="url(#cap)" />
      </g>

      <!-- Book pages -->
      <g transform="translate(180, 330) rotate(-10)" filter="url(#shadow)">
        <rect x="0" y="0" width="70" height="6" rx="2" fill="white" opacity="0.8" />
        <rect x="0" y="10" width="70" height="6" rx="2" fill="white" opacity="0.64" />
        <rect x="0" y="20" width="50" height="6" rx="2" fill="white" opacity="0.48" />
      </g>
      <g transform="translate(270, 335) rotate(5)" filter="url(#shadow)">
        <rect x="0" y="0" width="70" height="6" rx="2" fill="white" opacity="0.8" />
        <rect x="0" y="10" width="70" height="6" rx="2" fill="white" opacity="0.64" />
        <rect x="0" y="20" width="40" height="6" rx="2" fill="white" opacity="0.48" />
      </g>

      <!-- Pencil / Pen -->
      <g transform="translate(330, 260) rotate(25)" filter="url(#shadow)">
        <!-- Pen body -->
        <rect x="0" y="-4" width="55" height="8" rx="3" fill="white" opacity="0.9" />
        <!-- Pen tip -->
        <path d="M55,-4 L72,0 L55,4 Z" fill="#ffd700" opacity="0.9" />
        <!-- Pen clip -->
        <rect x="5" y="-6" width="20" height="2" rx="1" fill="white" opacity="0.7" />
      </g>
    </svg>
  `

  const outputPath = join(OUTPUT_DIR, size === 256 ? 'icon.png' : `icon-${size}.png`)
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(outputPath)
  console.log(`Generated ${outputPath}`)
}

async function main(): Promise<void> {
  for (const size of SIZES) {
    await generateIcon(size)
  }
  console.log('All icons generated!')
}

main().catch(console.error)
