// REPLACE THESE WITH REAL CUSTOMER REVIEWS BEFORE LAUNCH

/**
 * Placeholder reviews data for #reviews and #lineup rating badges.
 * Whenever any displayed review has `sample: true`, the UI displays a
 * clear "Sample reviews" honesty badge automatically.
 */
export const reviews = [
  {
    id: 'rev-1',
    name: 'Ananya K.',
    city: 'Bengaluru',
    shoeId: 'cloud-sneaker',
    rating: 5,
    text: 'Wore Cloud Puff for a full 12k-step day around Indiranagar straight out of the box. Zero heel rub and the toe box has honest room. True to UK size.',
    dateISO: '2026-10-14',
    sample: true,
  },
  {
    id: 'rev-2',
    name: 'Rohan M.',
    city: 'Mumbai',
    shoeId: 'zip-runner',
    rating: 5,
    text: 'Breathability on the knit upper is the standout—my feet stay noticeably cooler on humid morning runs. Light bounce without feeling wobbly.',
    dateISO: '2026-10-21',
    sample: true,
  },
  {
    id: 'rev-3',
    name: 'Meera S.',
    city: 'Pune',
    shoeId: 'dapper-derby',
    rating: 4,
    text: 'Looks sharp enough for client meetings, but the cork-cushioned sole walks like a sneaker. Took one day for the suede tongue to soften up.',
    dateISO: '2026-11-02',
    sample: true,
  },
  {
    id: 'rev-4',
    name: 'Kabir D.',
    city: 'New Delhi',
    shoeId: 'lazy-loafer',
    rating: 4,
    text: 'Super easy slip-on fit for travel days. If you sit between half sizes, go one size down if you wear them sockless.',
    dateISO: '2026-11-09',
    sample: true,
  },
  {
    id: 'rev-5',
    name: 'Tanya P.',
    city: 'Hyderabad',
    shoeId: 'puffy-slide',
    rating: 5,
    text: 'Thick cushioned footbed feels amazing on hard marble floors at home. Doesn’t squeak when wet either.',
    dateISO: '2026-11-15',
    sample: true,
  },
  {
    id: 'rev-6',
    name: 'Vikram N.',
    city: 'Chennai',
    shoeId: 'bounce-boot',
    rating: 5,
    text: 'The Hopla Pace locks the midfoot nicely when laced up. Underfoot rebound feels responsive on concrete without feeling stiff.',
    dateISO: '2026-11-19',
    sample: true,
  },
  {
    id: 'rev-7',
    name: 'Neha R.',
    city: 'Jaipur',
    shoeId: 'cloud-sneaker',
    rating: 4,
    text: 'Love the warm cream leather with the coral panels. Slightly thick tongue keeps the laces from digging into high insteps.',
    dateISO: '2026-11-26',
    sample: true,
  },
  {
    id: 'rev-8',
    name: 'Siddharth B.',
    city: 'Kolkata',
    shoeId: 'zip-runner',
    rating: 3,
    text: 'Very airy mesh and comfy heel padding. Wish the outsole had a bit deeper tread for slick monsoon pavements, though dry grip is great.',
    dateISO: '2026-12-01',
    sample: true,
  },
];

/**
 * Computes average rating, total count, and 5-to-1 star breakdown strictly from data.
 */
export function computeReviewSummary(reviewList) {
  const count = reviewList.length;
  if (count === 0) {
    return {
      count: 0,
      average: 0,
      distribution: [5, 4, 3, 2, 1].map((stars) => ({ stars, count: 0, pct: 0 })),
    };
  }

  const sum = reviewList.reduce((acc, r) => acc + r.rating, 0);
  const average = Math.round((sum / count) * 10) / 10;

  const distribution = [5, 4, 3, 2, 1].map((stars) => {
    const bucket = reviewList.filter((r) => r.rating === stars).length;
    return {
      stars,
      count: bucket,
      pct: Math.round((bucket / count) * 100),
    };
  });

  return { count, average, distribution };
}

export function getReviewsForShoe(shoeId) {
  return reviews.filter((r) => r.shoeId === shoeId);
}

export function formatReviewDate(dateISO) {
  try {
    return new Date(`${dateISO}T00:00:00`).toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return dateISO;
  }
}
