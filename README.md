# Hopla — Single-Page Shoe Brand Website

A minimal, playful footwear website built with **React**, **Vite**, **GSAP ScrollTrigger**, **Lenis**, and HTML5 `<canvas>` / CSS 3D transforms.

**Page Order:** `Hero` → `01 / Story` → `02 / Lineup` → `03 / Craft` → `04 / Reviews` → `05 / Contact (Footer)`

---

## 1. Run Locally

```bash
npm install
npm run dev
```

Open the local URL shown in your terminal (default: `http://localhost:5173/`).

```bash
npm run build
npm run preview
```

---

## 2. Swap Hero Animation Frames

1. Place `.gif` (or `.mp4` / `.mov`) file(s) inside **`assets/hero/`** (multiple files play in sequence as chapters). Your original files remain untouched as backups.
2. Run:

```bash
npm run extract:hero
```

This generates responsive WebP frame sequences (`quality: 90`, capped at 144 frames) in `public/assets/hero/desktop/` and `public/assets/hero/mobile/`.

---

## 3. Customize Brand Name, Colors, Story & Contact Email

- **Contact email, demo flag, nav links & hero timing:** Edit **`src/config/site.js`**:
  - `CONTACT_EMAIL` is defined **only** in `src/config/site.js` and imported everywhere (`FooterSection`, `ReviewModal`).
  - Set `DEMO_MODE = false` to remove the `"Demo site"` badge in the footer.
- **Colors, fonts (`Ultra` & `Slabo 27px`), spacing & easing:** Edit **`src/styles/theme.css`**.
- **Brand story, 3 pillars & maker card:** Edit **`src/data/story.js`**.
- **Craft specs:** Edit **`src/data/craft.js`**.

---

## 4. Add a New Shoe (and Review Chip)

1. Create a folder `public/assets/shoes/<your-shoe-id>/` and drop in 1–2 photos (for 3D tilt/float) or 8–12 angle photos (`01.webp`..`12.webp` for 360° sequence scrubbing).
2. Add an entry to **`src/data/shoes.js`** with `id`, `folder`, `name`, `type`, `priceInr`, `description`, `cardTint`, `bgTint`, `chipBg`, `soleNote`, and `sizes`.
   - The shoe automatically appears in `#lineup`, gets its own filter chip in `#reviews`, and appears in the enquiry/review forms.

---

## 5. Replace Sample Reviews with Real Customer Reviews

Open **`src/data/reviews.js`**:
1. Replace the placeholder objects with real customer reviews (`id`, `name`, `city`, `shoeId`, `rating`, `text`, `dateISO`).
2. Set `sample: false` (or remove the `sample` property) on every real review.
   - As soon as **zero** displayed reviews have `sample: true`, the `"Sample reviews - will be replaced with real customer feedback"` badge disappears automatically, and averages/counts recalculate from your data.

---

## 6. Connect Formspree (or Direct Email Delivery)

By default, the `#contact` enquiry form opens a pre-filled `mailto:` email to `CONTACT_EMAIL` with no backend needed.

To send enquiries silently in the background via Formspree (or any JSON POST endpoint):
1. Create a `.env` file in the project root:
   ```env
   VITE_FORM_ENDPOINT=https://formspree.io/f/your-form-id
   ```
2. Rebuild or restart `npm run dev`. The form will POST JSON via `fetch` and fall back to `mailto:` if the request fails.

---

## 7. Deploy for Free (Netlify or Vercel)

- **Build command:** `npm run build`
- **Publish / output directory:** `dist`
