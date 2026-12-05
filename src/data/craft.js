/**
 * Content for #craft (03 / Craft) — material & construction breakdown + interactive hotspots.
 * Coordinates (x, y in %) align directly with the Hopla Pace sneaker image.
 */
export const craftData = {
  label: '03 / Craft',
  title: 'Built from the sole up.',
  subtitle:
    'Click or hover any pin on the shoe to inspect how breathable uppers and dual-density rebound foam work together.',
  specs: [
    {
      num: '01',
      title: 'Open-cell mesh & overlays',
      detail: 'Lets warm air out on humid afternoons while keeping structured support over the midfoot.',
      hotspot: { x: 41, y: 49 },
    },
    {
      num: '02',
      title: 'Dual-density EVA core',
      detail: 'Softer foam directly beneath the heel and ball of the foot, framed by a firmer stability rim.',
      hotspot: { x: 64, y: 69 },
    },
    {
      num: '03',
      title: 'Zero-pinch ankle collar',
      detail: 'Rounded Achilles pillow with seamless interior binding so ankles never chafe without thick socks.',
      hotspot: { x: 75, y: 26 },
    },
    {
      num: '04',
      title: 'Flex-grooved rubber grip',
      detail: 'Deep forefoot flex channels let the shoe bend naturally with your toes on wet or smooth tiles.',
      hotspot: { x: 24, y: 81 },
    },
  ],
};
