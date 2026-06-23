const sharp = require('sharp')
const { join } = require('path')

const OUTPUT_DIR = join(__dirname, '..', 'resources')

const svg = `
<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
    </linearGradient>
    <filter id="shadow" x="-10%" y="-10%" width="130%" height="130%">
      <feDropShadow dx="0" dy="4" stdDeviation="8" flood-color="#000" flood-opacity="0.25"/>
    </filter>
  </defs>

  <!-- Background rounded square -->
  <rect x="36" y="36" width="440" height="440" rx="88" fill="url(#bg)" />

  <!-- Decorative dots -->
  <circle cx="150" cy="150" r="30" fill="white" opacity="0.08" />
  <circle cx="390" cy="140" r="18" fill="white" opacity="0.06" />

  <!-- Graduation Cap (top center) -->
  <g transform="translate(256, 210)" filter="url(#shadow)">
    <!-- Main cap shape -->
    <path d="M-100,10 L-100,-5 L100,-5 L100,10 L75,10 L75,0 L-75,0 L-75,10 Z" fill="white" opacity="0.95"/>
    <path d="M-120,-15 L0,-60 L120,-15 L95,-3 L0,-35 L-95,-3 Z" fill="white" opacity="0.95"/>
    <!-- Tassel -->
    <path d="M110,-10 Q145,25 120,55 Q110,68 118,85" fill="none" stroke="white" stroke-width="7" stroke-linecap="round" opacity="0.9"/>
    <circle cx="118" cy="90" r="10" fill="#FFD700" />
  </g>

  <!-- Books (bottom) -->
  <g transform="translate(175, 340) rotate(-8)" filter="url(#shadow)">
    <rect x="0" y="0" width="75" height="7" rx="3" fill="white" opacity="0.85"/>
    <rect x="0" y="12" width="75" height="7" rx="3" fill="white" opacity="0.65"/>
    <rect x="0" y="24" width="55" height="7" rx="3" fill="white" opacity="0.5"/>
  </g>
  <g transform="translate(270, 345) rotate(5)" filter="url(#shadow)">
    <rect x="0" y="0" width="75" height="7" rx="3" fill="white" opacity="0.85"/>
    <rect x="0" y="12" width="75" height="7" rx="3" fill="white" opacity="0.65"/>
    <rect x="0" y="24" width="45" height="7" rx="3" fill="white" opacity="0.5"/>
  </g>

  <!-- Teaching icon: person shape -->
  <g transform="translate(256, 310)" filter="url(#shadow)">
    <!-- Person body as simplified icon -->
    <circle cx="0" cy="-20" r="18" fill="white" opacity="0.85"/>
    <path d="M-30,10 Q-25,-5 0,-2 Q25,-5 30,10 L30,35 Q25,40 20,45 L-20,45 Q-25,40 -30,35 Z" fill="white" opacity="0.75"/>
  </g>
</svg>`

async function main() {
  const svgBuf = Buffer.from(svg)
  await sharp(svgBuf).resize(256, 256).png().toFile(join(OUTPUT_DIR, 'icon.png'))
  await sharp(svgBuf).resize(512, 512).png().toFile(join(OUTPUT_DIR, 'icon-512.png'))
  // Generate ICO for Windows
  await sharp(svgBuf).resize(256, 256).png().toFile(join(OUTPUT_DIR, 'icon.ico'))
  console.log('Icons generated successfully!')
}

main().catch(console.error)
