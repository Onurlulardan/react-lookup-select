import type { APIRoute } from 'astro';
import sharp from 'sharp';
import mark from '../assets/mark.svg?raw';

export const GET: APIRoute = async () => {
  const icon = mark.replace(/<svg[^>]*>/, '<svg x="64" y="56" width="84" height="84" viewBox="0 0 48 48" fill="none">');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="#f8f8f3"/>
    ${icon}
    <text x="168" y="109" font-family="sans-serif" font-size="34" font-weight="bold" fill="#125247">react-lookup-select</text>
    <text x="64" y="234" font-family="sans-serif" font-size="64" font-weight="bold" fill="#202c29">Select records,</text>
    <text x="64" y="310" font-family="sans-serif" font-size="64" font-weight="bold" fill="#202c29">not just labels.</text>
    <text x="64" y="394" font-family="sans-serif" font-size="27" fill="#586762">Searchable React modal grid</text>
    <text x="64" y="432" font-family="sans-serif" font-size="27" fill="#586762">Typed selection · Local &amp; remote data</text>
    <rect x="765" y="177" width="371" height="326" rx="20" fill="#fff" stroke="#125247" stroke-width="3"/>
    <rect x="787" y="201" width="327" height="48" rx="8" fill="#edf2eb" stroke="#b7c9bc"/>
    <circle cx="810" cy="224" r="9" stroke="#125247" stroke-width="3" fill="none"/>
    <path d="m817 231 9 9" stroke="#125247" stroke-width="3" stroke-linecap="round"/>
    <rect x="844" y="219" width="132" height="10" rx="5" fill="#b7c9bc"/>
    ${[0, 1, 2, 3].map(i => {
      const y = 273 + i * 48;
      return '<rect x="787" y="' + y + '" width="327" height="42" rx="5" fill="' + (i === 1 ? '#c6e5c3' : '#f3f6f1') + '"/>' +
        '<rect x="798" y="' + (y + 11) + '" width="20" height="20" rx="4" fill="' + (i === 1 ? '#08724e' : '#b7c6b9') + '"/>' +
        (i === 1 ? '<path d="m803 ' + (y + 21) + ' 4 4 7-9" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>' : '') +
        '<rect x="835" y="' + (y + 17) + '" width="112" height="8" rx="4" fill="#125247" opacity=".65"/>' +
        '<rect x="967" y="' + (y + 17) + '" width="125" height="8" rx="4" fill="#b7c6b9"/>';
    }).join('')}
    <text x="64" y="565" font-family="sans-serif" font-size="22" fill="#125247">MIT licensed · React 18+</text>
  </svg>`;
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
