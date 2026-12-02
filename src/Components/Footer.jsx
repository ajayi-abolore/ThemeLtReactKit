
import '../Assets/css/Footer.css';

function SocialIcon({ name }) {
  const icons = {
    instagram: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="18" cy="6" r="0.8" fill="currentColor" />
      </>
    ),
    facebook: (
      <path d="M14 8h3V4h-3a5 5 0 0 0-5 5v3H6v4h3v4h4v-4h3l1-4h-4V9a1 1 0 0 1 1-1Z" />
    ),
    linkedin: (
      <>
        <path d="M5 9v10M5 5v.01M10 19v-6a3 3 0 0 1 6 0v6M10 9v10" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 24 24"
      width="19"
      height="19"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  );
}

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="sp-footer">
      <div className="sp-footer__container">

        <div className="sp-footer__main">
          <div className="sp-footer__brand-column">
            <a href="/" className="sp-footer__brand">
              StoryPress<span>.</span>
            </a>

            <p className="sp-footer__description">
              Stories, ideas and perspectives that inspire curiosity
              and meaningful conversations.
            </p>

            <div className="sp-footer__socials">
              <a href="#" aria-label="Instagram">
                <SocialIcon name="instagram" />
              </a>
              <a href="#" aria-label="Facebook">
                <SocialIcon name="facebook" />
              </a>
              <a href="#" aria-label="LinkedIn">
                <SocialIcon name="linkedin" />
              </a>
            </div>
          </div>

          <div className="sp-footer__links-column">
            <h3>Explore</h3>
            <a href="/">Home</a>
            <a href="/stories">Latest Stories</a>
            <a href="/categories">Categories</a>
          </div>

          <div className="sp-footer__links-column">
            <h3>Company</h3>
            <a href="/about">About Us</a>
            <a href="/contact">Contact</a>
            <a href="/privacy">Privacy Policy</a>
          </div>

          <div className="sp-footer__closing">
            <span className="sp-footer__eyebrow">STORIES WORTH SHARING</span>
            <h2>Ideas that stay with you.</h2>
            <p>
              Discover fresh perspectives, thoughtful insights and
              stories worth your time.
            </p>
            <a href="/stories" className="sp-footer__cta">
              Explore Stories <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <div className="sp-footer__bottom">
          <p>© {year} StoryPress. All rights reserved.</p>

          <div className="sp-footer__bottom-links">
            <a href="/privacy">Privacy</a>
            <a href="/terms">Terms</a>
          </div>

          <button
            type="button"
            className="sp-footer__back-top"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            Back to top <span aria-hidden="true">↑</span>
          </button>
        </div>

      </div>
    </footer>
  );
}
