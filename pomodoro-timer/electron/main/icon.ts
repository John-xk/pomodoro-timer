import { nativeImage, type NativeImage } from 'electron'

/**
 * Generate a tomato icon as a NativeImage from SVG.
 * Works for both tray (16-32px) and window/ taskbar (256px).
 */
export function createTomatoIcon(size: number): NativeImage {
  const half = size / 2

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <defs>
      <radialGradient id="bodyGrad" cx="40%" cy="35%" r="55%">
        <stop offset="0%" stop-color="#F1948A"/>
        <stop offset="40%" stop-color="#E74C3C"/>
        <stop offset="100%" stop-color="#A93226"/>
      </radialGradient>
      <radialGradient id="highlight" cx="50%" cy="30%" r="30%">
        <stop offset="0%" stop-color="rgba(255,255,255,0.35)"/>
        <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
      </radialGradient>
    </defs>

    <!-- Shadow -->
    <ellipse cx="${half}" cy="${size * 0.88}" rx="${size * 0.32}" ry="${size * 0.04}" fill="rgba(0,0,0,0.08)"/>

    <!-- Main body -->
    <ellipse cx="${half}" cy="${size * 0.48}" rx="${size * 0.34}" ry="${size * 0.38}" fill="url(#bodyGrad)"/>

    <!-- Highlight/shine -->
    <ellipse cx="${half * 0.85}" cy="${size * 0.32}" rx="${size * 0.13}" ry="${size * 0.10}" fill="url(#highlight)"/>

    <!-- Small light dot -->
    <circle cx="${half * 0.8}" cy="${size * 0.28}" r="${size * 0.025}" fill="rgba(255,255,255,0.5)"/>

    <!-- Stem -->
    <path d="M${half * 0.88} ${size * 0.10} Q${half} ${size * 0.04} ${half * 1.12} ${size * 0.10} Q${half * 1.06} ${size * 0.14} ${half * 0.94} ${size * 0.14} Z" fill="#6B8E23"/>

    <!-- Left leaf -->
    <path d="M${half} ${size * 0.10} Q${half * 0.7} ${size * 0.04} ${half * 0.75} ${size * 0.16} Q${half * 0.85} ${size * 0.18} ${half} ${size * 0.10}" fill="#7CB342"/>
    <path d="M${half * 0.75} ${size * 0.16} Q${half * 0.65} ${size * 0.20} ${half * 0.7} ${size * 0.22}" stroke="#558B2F" stroke-width="${size * 0.015}" fill="none"/>

    <!-- Right leaf -->
    <path d="M${half} ${size * 0.10} Q${half * 1.3} ${size * 0.04} ${half * 1.25} ${size * 0.16} Q${half * 1.15} ${size * 0.18} ${half} ${size * 0.10}" fill="#7CB342"/>
    <path d="M${half * 1.25} ${size * 0.16} Q${half * 1.35} ${size * 0.20} ${half * 1.3} ${size * 0.22}" stroke="#558B2F" stroke-width="${size * 0.015}" fill="none"/>

    <!-- Face / smile when size is large enough -->
    ${size >= 48 ? `
    <!-- Eyes -->
    <ellipse cx="${half * 0.82}" cy="${size * 0.44}" rx="${size * 0.03}" ry="${size * 0.04}" fill="#5D4037"/>
    <ellipse cx="${half * 1.18}" cy="${size * 0.44}" rx="${size * 0.03}" ry="${size * 0.04}" fill="#5D4037"/>
    <!-- Eye shine -->
    <circle cx="${half * 0.84}" cy="${size * 0.425}" r="${size * 0.01}" fill="rgba(255,255,255,0.6)"/>
    <circle cx="${half * 1.20}" cy="${size * 0.425}" r="${size * 0.01}" fill="rgba(255,255,255,0.6)"/>
    <!-- Smile -->
    <path d="M${half * 0.82} ${size * 0.52} Q${half} ${size * 0.60} ${half * 1.18} ${size * 0.52}" fill="none" stroke="#5D4037" stroke-width="${size * 0.02}" stroke-linecap="round"/>
    ` : ''}
  </svg>`

  const dataUrl = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
  const img = nativeImage.createFromDataURL(dataUrl)

  // Resize to exact requested size for best rendering
  return img.resize({ width: size, height: size, quality: 'best' })
}
