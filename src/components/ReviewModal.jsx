import { useEffect, useState } from 'react';
import { CONTACT_EMAIL } from '../config/site';
import { shoes } from '../data/shoes';
import './ReviewModal.css';

/**
 * "Share your review" modal:
 * - Tap-to-rate animated stars, name, shoe select, review text
 * - Does NOT publish anything locally: opens a pre-filled mailto: to CONTACT_EMAIL
 *   and displays a friendly thank-you state.
 */
export function ReviewModal({ isOpen, onClose }) {
  const [name, setName] = useState('');
  const [shoeId, setShoeId] = useState(shoes[0].id);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setSubmitted(false);
    setErrors({});
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!name.trim() || name.trim().length < 2) next.name = 'Please enter your name.';
    if (!text.trim() || text.trim().length < 8) next.text = 'Share a few words about the fit or feel.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const chosenShoe = shoes.find((s) => s.id === shoeId)?.name || shoeId;
    const subject = encodeURIComponent(`Hopla review - ${chosenShoe}`);
    const body = encodeURIComponent(
      `Name: ${name.trim()}\nShoe: ${chosenShoe}\nRating: ${rating}/5\n\nReview:\n${text.trim()}`
    );

    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    setSubmitted(true);
    setName('');
    setText('');
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="review-modal">
        <button
          type="button"
          className="modal-card__close"
          onClick={onClose}
          aria-label="Close review form"
          data-cursor="click"
        >
          ✕
        </button>

        <span className="section-label">Share your review</span>
        <h3 id="review-modal-title" className="review-modal__title">
          How do your Hoplas feel?
        </h3>

        {submitted ? (
          <div className="review-modal__thanks" role="status">
            <h4>Thank you for sharing!</h4>
            <p>
              Your email app has been opened with your review addressed to{' '}
              <strong>{CONTACT_EMAIL}</strong>. Nothing is auto-published until we review it.
            </p>
            <button type="button" className="btn-accent" onClick={onClose} data-cursor="click">
              Done
            </button>
          </div>
        ) : (
          <form className="review-modal__form" onSubmit={handleSubmit} noValidate>
            <div className="review-modal__field">
              <label htmlFor="rev-name">Your name</label>
              <input
                id="rev-name"
                type="text"
                placeholder="e.g. Priya M."
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              {errors.name && <span className="review-modal__error">{errors.name}</span>}
            </div>

            <div className="review-modal__field">
              <label htmlFor="rev-shoe">Which pair?</label>
              <select id="rev-shoe" value={shoeId} onChange={(e) => setShoeId(e.target.value)}>
                {shoes.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.type})
                  </option>
                ))}
              </select>
            </div>

            <div className="review-modal__field">
              <span>Rating</span>
              <div className="review-modal__stars" role="radiogroup" aria-label="Star rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    role="radio"
                    aria-checked={rating === star}
                    aria-label={`${star} star${star > 1 ? 's' : ''}`}
                    className={`review-modal__star ${star <= rating ? 'is-on' : ''}`}
                    onClick={() => setRating(star)}
                    data-cursor="click"
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            <div className="review-modal__field">
              <label htmlFor="rev-text">Your note</label>
              <textarea
                id="rev-text"
                rows={3}
                placeholder="How is the cushioning, breathability, or sizing?"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              {errors.text && <span className="review-modal__error">{errors.text}</span>}
            </div>

            <button type="submit" className="btn-accent" data-cursor="click">
              Send via email
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
