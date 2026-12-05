/**
 * Product catalog for #lineup (3D Cylinder Ring).
 *
 * Each `folder` maps automatically to `public/assets/shoes/<folder>/`.
 * - 8+ images in that folder -> 360° image-sequence scrubbing on canvas.
 * - 1-7 images in that folder -> smooth 3D tilt, float & shadow fallback.
 */
export const shoes = [
  {
    id: 'cloud-sneaker',
    folder: 'cloud-sneaker',
    name: 'Cloud Puff',
    type: 'Everyday Sneaker',
    priceInr: 4299,
    description: 'Pillow-tongued court sneaker built to soften city concrete.',
    cardTint: 'var(--tint-peach)',
    bgTint: '#FFF1E8',
    chipBg: '#FFE8DC',
    soleNote: 'Dual-density marshmallow EVA midsole',
    fitNote: 'True to UK size with a relaxed toe box.',
    sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'],
    colorways: [
      { id: 'coral', name: 'Coral & Cream', swatch: '#FF5A36', filter: 'none', tint: '#FFE8DC' },
      { id: 'mint', name: 'Sage & Chalk', swatch: '#3BA583', filter: 'hue-rotate(138deg) saturate(0.85)', tint: '#E2F4EA' },
      { id: 'berry', name: 'Plum & Oat', swatch: '#7C4D8C', filter: 'hue-rotate(272deg) saturate(0.82)', tint: '#ECE6FA' },
    ],
  },
  {
    id: 'zip-runner',
    folder: 'zip-runner',
    name: 'Zip Dash',
    type: 'Running Shoe',
    priceInr: 5499,
    description: 'Breezy knit runner tuned for early laps and brisk errands.',
    cardTint: 'var(--tint-mint)',
    bgTint: '#EAF7F0',
    chipBg: '#E2F4EA',
    soleNote: 'Rocker-curved high-rebound foam',
    fitNote: 'Snug midfoot lock; size up if between sizes.',
    sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
    colorways: [
      { id: 'sage', name: 'Fresh Mint', swatch: '#77A892', filter: 'none', tint: '#E2F4EA' },
      { id: 'sky', name: 'Ice Slate', swatch: '#5B92C4', filter: 'hue-rotate(55deg) saturate(1.1)', tint: '#E3EFFA' },
      { id: 'warm', name: 'Sandstone', swatch: '#C99862', filter: 'hue-rotate(-95deg) saturate(1.15)', tint: '#FFF3D1' },
    ],
  },
  {
    id: 'dapper-derby',
    folder: 'dapper-derby',
    name: 'Dapper Pop',
    type: 'Formal Derby',
    priceInr: 6299,
    description: 'Clean suede derby hiding sneaker-grade underfoot cushion.',
    cardTint: 'var(--tint-lilac)',
    bgTint: '#F2EEFC',
    chipBg: '#ECE6FA',
    soleNote: 'Cork-cushioned flexible dress welt',
    fitNote: 'Tailored forefoot; true to UK dress size.',
    sizes: ['UK 7', 'UK 8', 'UK 9', 'UK 10'],
    colorways: [
      { id: 'plum', name: 'Plum Suede', swatch: '#855A77', filter: 'none', tint: '#ECE6FA' },
      { id: 'espresso', name: 'Warm Clay', swatch: '#A66346', filter: 'hue-rotate(36deg) saturate(1.15)', tint: '#FFE8DC' },
      { id: 'slate', name: 'Deep Navy', swatch: '#4B5D8A', filter: 'hue-rotate(-78deg) saturate(1.1)', tint: '#E3EFFA' },
    ],
  },
  {
    id: 'lazy-loafer',
    folder: 'lazy-loafer',
    name: 'Lazy Sunday',
    type: 'Slip-On Loafer',
    priceInr: 3899,
    description: 'No laces, soft heel counter, and easy slip-in comfort.',
    cardTint: 'var(--tint-butter)',
    bgTint: '#FFF7DF',
    chipBg: '#FFF3D1',
    soleNote: 'Featherlight suede flex cupsole',
    fitNote: 'Easy slip-in; size down if worn barefoot.',
    sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'],
    colorways: [
      { id: 'honey', name: 'Honey Mustard', swatch: '#D6A138', filter: 'none', tint: '#FFF3D1' },
      { id: 'terracotta', name: 'Rust Suede', swatch: '#C9613D', filter: 'hue-rotate(-24deg) saturate(1.1)', tint: '#FFE8DC' },
      { id: 'olive', name: 'Moss Olive', swatch: '#7A9A4E', filter: 'hue-rotate(44deg) saturate(0.9)', tint: '#E2F4EA' },
    ],
  },
  {
    id: 'puffy-slide',
    folder: 'puffy-slide',
    name: 'Puffy Slide',
    type: 'Pool & Home Slide',
    priceInr: 1999,
    description: 'One-piece molded pillow strap for balconies and slow Sundays.',
    cardTint: 'var(--tint-sky)',
    bgTint: '#EBF4FC',
    chipBg: '#E3EFFA',
    soleNote: 'Contoured single-pour EVA footbed',
    fitNote: 'Generous cushioned strap; true to size.',
    sizes: ['UK 5', 'UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'],
    colorways: [
      { id: 'sky', name: 'Cloud Blue', swatch: '#7AB8EA', filter: 'none', tint: '#E3EFFA' },
      { id: 'coral', name: 'Sunset Coral', swatch: '#FF6B4A', filter: 'hue-rotate(155deg) saturate(1.15)', tint: '#FFE8DC' },
      { id: 'lilac', name: 'Soft Lilac', swatch: '#A88EE0', filter: 'hue-rotate(60deg) saturate(0.95)', tint: '#ECE6FA' },
    ],
  },
  {
    id: 'bounce-boot',
    folder: 'bounce-boot',
    name: 'Hopla Pace',
    type: 'Performance Trainer',
    priceInr: 5999,
    description: 'Breathable mesh upper with coral overlays and springy heel support.',
    cardTint: 'var(--tint-blush)',
    bgTint: '#FCECF0',
    chipBg: '#FBE4EA',
    soleNote: 'Segmented air-pocket rebound outsole',
    fitNote: 'True to UK size with supportive arch wrap.',
    sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'],
    colorways: [
      { id: 'flame', name: 'Hopla Orange', swatch: '#FF5A36', filter: 'none', tint: '#FBE4EA' },
      { id: 'teal', name: 'Aqua Dash', swatch: '#2BA489', filter: 'hue-rotate(148deg) saturate(0.9)', tint: '#E2F4EA' },
      { id: 'violet', name: 'Electric Plum', swatch: '#7C54C7', filter: 'hue-rotate(242deg) saturate(0.85)', tint: '#ECE6FA' },
    ],
  },
];

export const sizeChart = [
  { uk: 'UK 5', us: 'US 6', eu: '38', cm: '23.8' },
  { uk: 'UK 6', us: 'US 7', eu: '39', cm: '24.6' },
  { uk: 'UK 7', us: 'US 8', eu: '41', cm: '25.4' },
  { uk: 'UK 8', us: 'US 9', eu: '42', cm: '26.2' },
  { uk: 'UK 9', us: 'US 10', eu: '43', cm: '27.1' },
  { uk: 'UK 10', us: 'US 11', eu: '44', cm: '27.9' },
  { uk: 'UK 11', us: 'US 12', eu: '45', cm: '28.7' },
];

export function formatInr(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
