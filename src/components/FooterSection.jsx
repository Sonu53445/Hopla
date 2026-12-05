import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CONTACT_EMAIL, DEMO_MODE, siteConfig } from '../config/site';
import { shoes } from '../data/shoes';
import './FooterSection.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * #contact / Footer:
 * - Giant "Hopla" Ultra wordmark rising on enter, letters bounce on hover & drift with cursor
 * - Enquiry form (name, phone, shoe, message) with two-layer delivery:
 *   VITE_FORM_ENDPOINT fetch POST (with mailto fallback) or direct pre-filled mailto: CONTACT_EMAIL
 * - Visible "Email us" link + "Copy email" button with "Copied!" toast
 * - Footer nav, socials, "Back to top" with rotating coral cylinder icon, and DEMO_MODE note
 */
export function FooterSection({ prefilledShoe = '', reducedMotion, onNavigate }) {
  const footerRef = useRef(null);
  const wordmarkRef = useRef(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [shoe, setShoe] = useState(prefilledShoe);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent-mailto | sent-endpoint | error
  const [copied, setCopied] = useState(false);
  const [cursorDrift, setCursorDrift] = useState(0);

  useEffect(() => {
    if (prefilledShoe) {
      setShoe(prefilledShoe);
      setStatus('idle');
    }
  }, [prefilledShoe]);

  // Footer wordmark rising entrance
  useEffect(() => {
    if (reducedMotion || !wordmarkRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(wordmarkRef.current, {
        y: 64,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: wordmarkRef.current,
          start: 'top 92%',
          once: true,
        },
      });
    }, footerRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const validate = () => {
    const next = {};
    if (!name.trim() || name.trim().length < 2) {
      next.name = 'Please share your name (at least 2 letters).';
    }
    const digits = phone.replace(/[^\d+]/g, '');
    if (!digits || digits.length < 7) {
      next.phone = 'Enter a valid phone or WhatsApp number.';
    }
    if (!message.trim() || message.trim().length < 5) {
      next.message = 'Tell us what you are looking for.';
    }
    return next;
  };

  const openMailtoFallback = (cleanName, cleanPhone, cleanShoe, cleanMsg) => {
    const subjectShoe = cleanShoe || 'General';
    const subject = encodeURIComponent(`Hopla enquiry - ${subjectShoe}`);
    const body = encodeURIComponent(
      `Name: ${cleanName}\nPhone: ${cleanPhone}\nShoe: ${subjectShoe}\n\nMessage:\n${cleanMsg}`
    );
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    setStatus('sent-mailto');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const cleanShoe = shoe.trim();
    const cleanMsg = message.trim();

    const endpoint = import.meta.env.VITE_FORM_ENDPOINT;

    if (endpoint) {
      setStatus('sending');
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            name: cleanName,
            phone: cleanPhone,
            shoe: cleanShoe || 'General',
            message: cleanMsg,
          }),
        });
        if (!res.ok) throw new Error('Endpoint rejected request');
        setStatus('sent-endpoint');
        setName('');
        setPhone('');
        setMessage('');
        return;
      } catch {
        // Fallback to mailto if Formspree/endpoint fails
        openMailtoFallback(cleanName, cleanPhone, cleanShoe, cleanMsg);
        return;
      }
    }

    openMailtoFallback(cleanName, cleanPhone, cleanShoe, cleanMsg);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
    } catch {
      const temp = document.createElement('textarea');
      temp.value = CONTACT_EMAIL;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      document.body.removeChild(temp);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleWordmarkMove = (e) => {
    if (reducedMotion || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    setCursorDrift(nx * 14);
  };

  const letters = siteConfig.brandName.split('');
  const isSuccess = status === 'sent-mailto' || status === 'sent-endpoint';

  return (
    <footer id="contact" ref={footerRef} className="footer">
      <div className="container footer__top">
        <div className="footer__left">
          <h2 className="footer__heading">Say hello.</h2>
          <p className="footer__blurb">{siteConfig.footer.blurb}</p>

          <div className="footer__email-actions">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="btn-outline"
              data-cursor="click"
            >
              Email us ↗
            </a>
            <button
              type="button"
              className="footer__copy-btn"
              onClick={handleCopyEmail}
              data-cursor="copy"
            >
              {copied ? 'Copied!' : 'Copy email'}
            </button>
            {copied && (
              <span className="footer__copied-toast" role="status">
                Copied {CONTACT_EMAIL}
              </span>
            )}
          </div>

          <div className="footer__links-grid">
            <div>
              <span className="footer__col-label">Sections</span>
              <ul className="footer__link-list">
                {siteConfig.nav.links.map((link) => (
                  <li key={link.id}>
                    <a
                      href={link.href}
                      data-cursor="click"
                      onClick={(e) => {
                        if (onNavigate) {
                          e.preventDefault();
                          onNavigate(link.href);
                        }
                      }}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <span className="footer__col-label">Connect</span>
              <ul className="footer__link-list">
                {siteConfig.footer.socials.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor="click"
                    >
                      {item.label} ↗
                    </a>
                  </li>
                ))}
                <li>
                  <a href={`mailto:${CONTACT_EMAIL}`} data-cursor="click">
                    {CONTACT_EMAIL}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Enquiry Form */}
        <div className="footer__form-card">
          <h3 className="footer__form-title">{siteConfig.footer.form.title}</h3>

          {isSuccess ? (
            <div className="footer__success" role="status">
              <h4>{siteConfig.footer.form.successTitle}</h4>
              <p>
                {status === 'sent-endpoint'
                  ? siteConfig.footer.form.successEndpointBody
                  : siteConfig.footer.form.successMailtoBody}
              </p>
              <button
                type="button"
                className="btn-outline"
                onClick={() => setStatus('idle')}
                data-cursor="click"
              >
                Send another enquiry
              </button>
            </div>
          ) : (
            <form className="footer__form" onSubmit={handleSubmit} noValidate>
              <div className="footer__field">
                <label htmlFor="enquiry-name" className="sr-only">
                  Name
                </label>
                <input
                  id="enquiry-name"
                  type="text"
                  placeholder={siteConfig.footer.form.namePlaceholder}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name && <span className="footer__error">{errors.name}</span>}
              </div>

              <div className="footer__field">
                <label htmlFor="enquiry-phone" className="sr-only">
                  Phone
                </label>
                <input
                  id="enquiry-phone"
                  type="tel"
                  placeholder={siteConfig.footer.form.phonePlaceholder}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  aria-invalid={Boolean(errors.phone)}
                />
                {errors.phone && <span className="footer__error">{errors.phone}</span>}
              </div>

              <div className="footer__field">
                <label htmlFor="enquiry-shoe" className="sr-only">
                  Shoe
                </label>
                <input
                  id="enquiry-shoe"
                  type="text"
                  list="hopla-shoe-options"
                  placeholder={siteConfig.footer.form.shoePlaceholder}
                  value={shoe}
                  onChange={(e) => setShoe(e.target.value)}
                />
                <datalist id="hopla-shoe-options">
                  {shoes.map((s) => (
                    <option key={s.id} value={s.name} />
                  ))}
                </datalist>
              </div>

              <div className="footer__field">
                <label htmlFor="enquiry-message" className="sr-only">
                  Message
                </label>
                <textarea
                  id="enquiry-message"
                  rows={3}
                  placeholder={siteConfig.footer.form.messagePlaceholder}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  aria-invalid={Boolean(errors.message)}
                />
                {errors.message && <span className="footer__error">{errors.message}</span>}
              </div>

              <button
                type="submit"
                className="btn-accent"
                disabled={status === 'sending'}
                data-cursor="click"
              >
                {status === 'sending' ? 'Sending...' : siteConfig.footer.form.submitLabel}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Giant Interactive Wordmark */}
      <div
        className="container footer__wordmark-wrap"
        onPointerMove={handleWordmarkMove}
        onPointerLeave={() => setCursorDrift(0)}
      >
        <div
          ref={wordmarkRef}
          className="footer__wordmark"
          aria-label={siteConfig.brandName}
          style={{ transform: `translateX(${cursorDrift.toFixed(1)}px)` }}
        >
          {letters.map((char, idx) => (
            <span key={`${char}-${idx}`} className="footer__letter">
              {char}
            </span>
          ))}
        </div>

        <div className="footer__bottom">
          <div className="footer__legal">
            <small>© {new Date().getFullYear()} {siteConfig.footer.copyright}</small>
            {DEMO_MODE && <span className="footer__demo-note">Demo site</span>}
          </div>

          <button
            type="button"
            className="footer__top-btn"
            onClick={() => onNavigate?.('#hero')}
            data-cursor="click"
          >
            <span className="footer__cyl-icon" aria-hidden="true" />
            <span>Back to top ↑</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
