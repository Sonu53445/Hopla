import { useEffect, useMemo, useState } from 'react';
import { formatInr, sizeChart } from '../data/shoes';
import { formatReviewDate, getReviewsForShoe } from '../data/reviews';
import { getShoeMedia } from '../utils/shoeImageLoader';
import { ShoeViewer } from './ShoeViewer';
import './QuickViewModal.css';

/**
 * Quick-view modal:
 * - Interactive larger ShoeViewer + colorway swatches + size pills + Size & Fit Guide toggle
 * - "Enquire" button (pre-fills shoe + colorway + size in #contact)
 * - Shows up to 2 reviews for the shoe + "See all reviews" link
 */
export function QuickViewModal({
  shoe,
  initialColorIndex = 0,
  reducedMotion,
  onClose,
  onEnquire,
  onSeeAllReviews,
}) {
  const [spin, setSpin] = useState(0.15);
  const [selectedSize, setSelectedSize] = useState(shoe?.sizes?.[1] || shoe?.sizes?.[0] || 'UK 8');
  const [colorIdx, setColorIdx] = useState(initialColorIndex);
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  const media = useMemo(() => (shoe ? getShoeMedia(shoe.folder) : null), [shoe]);
  const shoeReviews = useMemo(() => (shoe ? getReviewsForShoe(shoe.id) : []), [shoe]);

  useEffect(() => {
    if (!shoe) return;
    setSelectedSize(shoe.sizes?.[1] || shoe.sizes?.[0] || 'UK 8');
    setColorIdx(initialColorIndex);
    setShowSizeGuide(false);
    setSpin(0.15);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [shoe, initialColorIndex, onClose]);

  if (!shoe) return null;

  const activeColor = shoe.colorways?.[colorIdx] || shoe.colorways?.[0];

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-shoe-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <button
          type="button"
          className="modal-card__close"
          onClick={onClose}
          aria-label="Close quick view"
          data-cursor="click"
        >
          ✕
        </button>

        <div
          className="modal-card__visual"
          style={{ backgroundColor: activeColor?.tint || shoe.cardTint }}
        >
          <div className="modal-card__shoe">
            <ShoeViewer
              folder={shoe.folder}
              alt={`${shoe.name} (${activeColor?.name || ''}) interactive preview`}
              progress={spin}
              colorFilter={activeColor?.filter}
              isActive={true}
              eager={true}
              reducedMotion={reducedMotion}
            />
          </div>

          <label className="modal-card__slider-wrap">
            <span>{media?.mode === 'sequence' ? 'Spin angle' : 'Tilt & inspect'}</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={spin}
              onChange={(e) => setSpin(parseFloat(e.target.value))}
              aria-label={`Rotate ${shoe.name}`}
            />
          </label>
        </div>

        <div className="modal-card__body">
          <span className="section-label">{shoe.type}</span>
          <h3 id="modal-shoe-title" className="modal-card__title">
            {shoe.name}
          </h3>
          <p className="modal-card__price">{formatInr(shoe.priceInr)}</p>
          <p className="modal-card__desc">{shoe.description}</p>

          <div className="modal-card__detail">
            <strong>Sole spec:</strong> {shoe.soleNote}
          </div>

          {/* Colorways */}
          {shoe.colorways?.length > 1 && (
            <div className="modal-card__colorways">
              <span className="modal-card__sizes-label">
                Colorway: <strong>{activeColor?.name}</strong>
              </span>
              <div className="modal-card__swatch-row">
                {shoe.colorways.map((cw, idx) => (
                  <button
                    key={cw.id}
                    type="button"
                    aria-label={cw.name}
                    aria-pressed={colorIdx === idx}
                    className={`lineup__swatch ${colorIdx === idx ? 'is-active' : ''}`}
                    style={{ '--swatch-color': cw.swatch }}
                    onClick={() => setColorIdx(idx)}
                    data-cursor="click"
                  />
                ))}
              </div>
            </div>
          )}

          {/* Sizes + Size Guide toggle */}
          <div className="modal-card__sizes">
            <div className="modal-card__sizes-head">
              <span className="modal-card__sizes-label">Size:</span>
              <button
                type="button"
                className="modal-card__guide-toggle"
                aria-expanded={showSizeGuide}
                onClick={() => setShowSizeGuide((v) => !v)}
                data-cursor="click"
              >
                {showSizeGuide ? 'Hide size guide' : 'Size & fit guide'}
              </button>
            </div>
            <div className="modal-card__size-list">
              {shoe.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  className={`modal-card__size-pill ${selectedSize === size ? 'is-selected' : ''}`}
                  onClick={() => setSelectedSize(size)}
                  data-cursor="click"
                >
                  {size}
                </button>
              ))}
            </div>

            {showSizeGuide && (
              <div className="modal-card__size-guide" role="region" aria-label="Shoe size chart">
                {shoe.fitNote && <p className="modal-card__fit-tip">Fit tip: {shoe.fitNote}</p>}
                <table className="modal-card__size-table">
                  <thead>
                    <tr>
                      <th>UK</th>
                      <th>US</th>
                      <th>EU</th>
                      <th>Foot (cm)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sizeChart.map((row) => (
                      <tr key={row.uk}>
                        <td>{row.uk}</td>
                        <td>{row.us}</td>
                        <td>{row.eu}</td>
                        <td>{row.cm}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {shoeReviews.length > 0 && (
            <div className="modal-card__reviews">
              <div className="modal-card__reviews-head">
                <strong>Walker notes</strong>
                <button
                  type="button"
                  className="modal-card__see-all"
                  onClick={() => onSeeAllReviews(shoe.id)}
                  data-cursor="click"
                >
                  See all reviews →
                </button>
              </div>
              {shoeReviews.slice(0, 2).map((rev) => (
                <div key={rev.id} className="modal-card__review-item">
                  <div className="modal-card__review-meta">
                    <span>{rev.name}</span>
                    <span className="modal-card__review-stars">{'★'.repeat(rev.rating)}</span>
                    <span className="modal-card__review-date">{formatReviewDate(rev.dateISO)}</span>
                  </div>
                  <p>“{rev.text}”</p>
                </div>
              ))}
            </div>
          )}

          <div className="modal-card__footer">
            <button
              type="button"
              className="btn-accent"
              onClick={() =>
                onEnquire(`${shoe.name}${activeColor ? ` — ${activeColor.name}` : ''} (${selectedSize})`)
              }
              data-cursor="click"
            >
              Enquire
            </button>
            <button type="button" className="btn-outline" onClick={onClose} data-cursor="click">
              Back to ring
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
