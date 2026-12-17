/**
 * A built-in illustrated "selfie" so the polish step can be tested without uploading anything.
 * Deliberately a bit flat / dull so the enhancement is visible.
 */
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5b5a6e"/><stop offset="1" stop-color="#3a3947"/>
    </linearGradient>
    <radialGradient id="lamp" cx="0.8" cy="0.15" r="0.5">
      <stop offset="0" stop-color="#d9c7a0" stop-opacity="0.6"/><stop offset="1" stop-color="#d9c7a0" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="skin" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#c9a48c"/><stop offset="1" stop-color="#a7826d"/>
    </linearGradient>
  </defs>
  <rect width="400" height="500" fill="url(#bg)"/>
  <rect width="400" height="500" fill="url(#lamp)"/>
  <circle cx="70" cy="90" r="6" fill="#e7d9b5" opacity="0.5"/>
  <circle cx="330" cy="60" r="9" fill="#e7d9b5" opacity="0.4"/>
  <circle cx="360" cy="180" r="5" fill="#e7d9b5" opacity="0.35"/>
  <path d="M60 500 C70 400 130 360 200 360 C270 360 330 400 340 500Z" fill="#4b5d6e"/>
  <path d="M170 330 h60 v45 c-10 12 -50 12 -60 0Z" fill="#a7826d"/>
  <path d="M112 190 C108 110 160 78 205 80 C262 82 296 122 290 200 C300 250 296 300 280 330 L120 330 C104 296 100 250 112 190Z" fill="#3b2a22"/>
  <ellipse cx="200" cy="225" rx="74" ry="92" fill="url(#skin)"/>
  <path d="M126 200 C130 140 170 118 210 120 C250 122 276 150 276 196 C250 170 215 160 180 168 C160 172 140 184 126 200Z" fill="#3b2a22"/>
  <ellipse cx="172" cy="228" rx="8" ry="5" fill="#2b211c"/>
  <ellipse cx="228" cy="228" rx="8" ry="5" fill="#2b211c"/>
  <path d="M160 212 q12 -7 24 0 M216 212 q12 -7 24 0" stroke="#3b2a22" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M200 238 q-6 22 4 26" stroke="#8d6a57" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M178 282 q22 16 44 0" stroke="#7a4a40" stroke-width="5" fill="none" stroke-linecap="round"/>
  <ellipse cx="160" cy="262" rx="14" ry="8" fill="#c98f86" opacity="0.25"/>
  <ellipse cx="240" cy="262" rx="14" ry="8" fill="#c98f86" opacity="0.25"/>
</svg>`;

export const SAMPLE_PHOTO = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
