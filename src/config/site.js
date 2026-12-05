/**
 * Central site configuration for Hopla.
 * Edit brand name, contact email, demo flag, navigation, and hero timing here.
 */
export const CONTACT_EMAIL = 'sonu8409566@gmail.com';
export const DEMO_MODE = true; // Set to false before launch to hide the "Demo site" footer note

export const siteConfig = {
  brandName: 'Hopla',
  tagline: 'Walk happy.',
  secondaryTagline: 'Shoes with a bounce.',
  nav: {
    links: [
      { id: 'story', label: 'Story', href: '#story' },
      { id: 'lineup', label: 'Lineup', href: '#lineup' },
      { id: 'craft', label: 'Craft', href: '#craft' },
      { id: 'reviews', label: 'Reviews', href: '#reviews' },
    ],
    ctaLabel: 'Shop',
    ctaHref: '#lineup',
  },
  hero: {
    pinDistanceDesktop: '+=440%',
    pinDistanceMobile: '+=240%',
    scrubSmoothing: 0.75,
    canvasAriaLabel:
      'Hopla coral and white performance running sneaker animated frame by frame as you scroll',
    scrollHint: 'Scroll',
    beats: [
      {
        id: 'walk',
        word: 'Walk.',
        accent: false,
        sub: 'Soft bounce built into every step.',
        start: 0.04,
        peakStart: 0.14,
        peakEnd: 0.3,
        end: 0.38,
      },
      {
        id: 'happy',
        word: 'Happy.',
        accent: true,
        sub: 'Breathable knit meets cloud foam.',
        start: 0.36,
        peakStart: 0.45,
        peakEnd: 0.63,
        end: 0.71,
      },
      {
        id: 'hopla',
        word: 'Hopla.',
        accent: false,
        sub: 'Light on your feet. Ready for the street.',
        start: 0.69,
        peakStart: 0.77,
        peakEnd: 0.93,
        end: 0.99,
      },
    ],
    reducedMotionTitle: 'Walk. Happy. Hopla.',
    reducedMotionSub: 'Breathable mesh, soft EVA cushion, and everyday bounce.',
  },
  lineup: {
    label: '02 / Lineup',
    title: 'The Collection',
    dragHint: 'Scroll, drag, or use arrow keys to spin',
    viewButtonLabel: 'View',
  },
  footer: {
    blurb: 'Questions about sizing, pairs, or custom orders? Write to us anytime.',
    socials: [
      { label: 'Instagram', href: 'https://instagram.com' },
      { label: 'WhatsApp', href: 'https://wa.me/919876543210' },
    ],
    form: {
      title: 'Quick Enquiry',
      namePlaceholder: 'Your name',
      phonePlaceholder: 'Phone / WhatsApp',
      shoePlaceholder: 'Shoe you are asking about (optional)',
      messagePlaceholder: 'Size question, delivery note, or hello...',
      submitLabel: 'Send Enquiry',
      successTitle: 'Ready to send!',
      successMailtoBody:
        'Your email app was opened with your enquiry pre-filled. You can also copy our email address anytime.',
      successEndpointBody: 'Thanks for reaching out to Hopla — your note has been sent.',
    },
    copyright: 'Hopla Footwear. Walk happy.',
  },
};
