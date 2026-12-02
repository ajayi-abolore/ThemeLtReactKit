
import { useMemo, useState } from 'react';
import '../Assets/css/Home.css';

const articles = [
  {
    id: 1,
    title: 'Mastering Long-Tail Keywords for Better Search Visibility',
    excerpt:
      'Discover how focused keyword strategies can help your content reach the right audience and attract meaningful engagement.',
    category: 'Technology',
    date: 'November 12, 2026',
    author: 'Sarah Williams',
    readTime: '6 min read',
    image:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=85',
    featured: true,
  },
  {
    id: 2,
    title: 'The Changing Landscape of Digital Storytelling',
    excerpt:
      'How creators are using new digital tools to tell more compelling stories and connect with modern audiences.',
    category: 'Digital Trends',
    date: 'November 10, 2026',
    author: 'Michael James',
    readTime: '5 min read',
    image:
      'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 3,
    title: 'Building a Brand That People Remember',
    excerpt:
      'A practical look at consistency, identity and the little details that make a brand memorable.',
    category: 'Business',
    date: 'November 8, 2026',
    author: 'Emily Carter',
    readTime: '7 min read',
    image:
      'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 4,
    title: 'A Smarter Approach to Productivity',
    excerpt:
      'Simple ways to organise your work, protect your focus and make more room for meaningful ideas.',
    category: 'Lifestyle',
    date: 'November 5, 2026',
    author: 'David Miller',
    readTime: '4 min read',
    image:
      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 5,
    title: 'What the Future Holds for Artificial Intelligence',
    excerpt:
      'Exploring the developments shaping the next generation of intelligent digital experiences.',
    category: 'Technology',
    date: 'November 2, 2026',
    author: 'Daniel Brooks',
    readTime: '8 min read',
    image:
      'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 6,
    title: 'Creating Better Experiences Through Design',
    excerpt:
      'Why thoughtful design is about more than appearance and how it shapes the way people interact.',
    category: 'Creative',
    date: 'October 29, 2026',
    author: 'Olivia Taylor',
    readTime: '5 min read',
    image:
      'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=900&q=85',
  },
];

const categories = [
  'All',
  'Technology',
  'Digital Trends',
  'Business',
  'Lifestyle',
  'Creative',
];

const featuredStories = [
  {
    id: 2,
    label: 'Digital Trends',
    title: 'The Changing Landscape of Digital Storytelling',
    author: 'Michael James',
    image:
      'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 3,
    label: 'Business',
    title: 'Building a Brand That People Remember',
    author: 'Emily Carter',
    image:
      'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 5,
    label: 'Technology',
    title: 'What the Future Holds for Artificial Intelligence',
    author: 'Daniel Brooks',
    image:
      'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=500&q=80',
  },
];

function ArticleCard({ article }) {
  return (
    <article className="sp-home-card">
      <a
        href={`/stories/${article.id}`}
        className="sp-home-card__image-link"
        aria-label={`Read ${article.title}`}
      >
        <img
          className="sp-home-card__image"
          src={article.image}
          alt={article.title}
          loading="lazy"
        />
        <span className="sp-home-card__image-arrow" aria-hidden="true">
          ↗
        </span>
      </a>

      <div className="sp-home-card__content">
        <div className="sp-home-card__meta">
          <span className="sp-home-card__category">
            {article.category}
          </span>
          <span className="sp-home-card__meta-dot">•</span>
          <span>{article.date}</span>
        </div>

        <h3>
          <a href={`/stories/${article.id}`}>
            {article.title}
          </a>
        </h3>

        <p>{article.excerpt}</p>

        <div className="sp-home-card__footer">
          <span>By {article.author}</span>
          <span>{article.readTime}</span>
        </div>
      </div>
    </article>
  );
}

export default function Home() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredArticles = useMemo(() => {
    return articles.filter((article) => {
      const matchesCategory =
        activeCategory === 'All' ||
        article.category === activeCategory;

      const search = searchTerm.toLowerCase().trim();

      const matchesSearch =
        !search ||
        article.title.toLowerCase().includes(search) ||
        article.excerpt.toLowerCase().includes(search) ||
        article.category.toLowerCase().includes(search) ||
        article.author.toLowerCase().includes(search);

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchTerm]);

  const featuredArticle = articles[0];

  return (
    <main className="sp-home">

      {/* INTRODUCTION */}
      <section className="sp-home-intro">
        <div className="sp-home-container">
          <span className="sp-home-eyebrow">
            <span className="sp-home-eyebrow__line" />
            THE STORYPRESS JOURNAL
          </span>

          <h1>
            Stories that inspire.
            <br />
            <span>Ideas that move you.</span>
          </h1>

          <p>
            Explore fresh perspectives, useful insights and stories
            that make you think differently. Discover something
            worth reading, every time.
          </p>

          <a href="#latest-stories" className="sp-home-primary-btn">
            Explore stories
            <span aria-hidden="true">↗</span>
          </a>

          <div className="sp-home-intro__note">
            <span className="sp-home-intro__note-dot" />
            A little inspiration for your everyday
          </div>
        </div>
      </section>

      {/* FEATURED STORIES */}
      <section className="sp-home-featured">
        <div className="sp-home-container">
          <div className="sp-home-section-heading sp-home-featured__heading">
            <div>
              <span className="sp-home-section-label">
                HANDPICKED FOR YOU
              </span>
              <h2>Stories worth your attention.</h2>
            </div>

            <a href="#latest-stories" className="sp-home-text-link">
              Discover more <span>↗</span>
            </a>
          </div>

          <div className="sp-home-featured__layout">
            <article className="sp-home-feature-main">
              <a
                href={`/stories/${featuredArticle.id}`}
                className="sp-home-feature-main__image"
              >
                <img
                  src={featuredArticle.image}
                  alt={featuredArticle.title}
                />
                <span className="sp-home-feature-main__badge">
                  Featured story
                </span>
              </a>

              <div className="sp-home-feature-main__content">
                <div className="sp-home-card__meta">
                  <span className="sp-home-card__category">
                    {featuredArticle.category}
                  </span>
                  <span className="sp-home-card__meta-dot">•</span>
                  <span>{featuredArticle.date}</span>
                </div>

                <h2>
                  <a href={`/stories/${featuredArticle.id}`}>
                    {featuredArticle.title}
                  </a>
                </h2>

                <p>{featuredArticle.excerpt}</p>

                <div className="sp-home-feature-main__byline">
                  <span>By {featuredArticle.author}</span>
                  <span>{featuredArticle.readTime}</span>
                </div>
              </div>
            </article>

            <div className="sp-home-feature-list">
              <div className="sp-home-feature-list__heading">
                <h3>Also worth reading</h3>
                <span>Editor's picks</span>
              </div>

              {featuredStories.map((story) => (
                <article className="sp-home-feature-item" key={story.id}>
                  <a
                    href={`/stories/${story.id}`}
                    className="sp-home-feature-item__image"
                  >
                    <img src={story.image} alt={story.title} loading="lazy" />
                  </a>

                  <div className="sp-home-feature-item__content">
                    <span>{story.label}</span>
                    <h4>
                      <a href={`/stories/${story.id}`}>
                        {story.title}
                      </a>
                    </h4>
                    <small>By {story.author}</small>
                  </div>
                </article>
              ))}

              <a href="#latest-stories" className="sp-home-feature-list__more">
                Browse all stories <span>→</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* LATEST ARTICLES */}
      <section className="sp-home-latest" id="latest-stories">
        <div className="sp-home-container">
          <div className="sp-home-section-heading sp-home-latest__heading">
            <div>
              <span className="sp-home-section-label">
                THE LATEST FROM STORYPRESS
              </span>
              <h2>Latest stories.</h2>
              <p>
                New ideas, fresh perspectives and interesting reads.
              </p>
            </div>

            <div className="sp-home-article-count">
              <strong>{filteredArticles.length.toString().padStart(2, '0')}</strong>
              <span>Stories</span>
            </div>
          </div>

          <div className="sp-home-toolbar">
            <div className="sp-home-categories" aria-label="Filter stories">
              {categories.map((category) => (
                <button
                  type="button"
                  key={category}
                  className={
                    activeCategory === category
                      ? 'sp-home-category-btn is-active'
                      : 'sp-home-category-btn'
                  }
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            <label className="sp-home-search">
              <span className="sp-home-search__icon" aria-hidden="true">
                ⌕
              </span>
              <input
                type="search"
                placeholder="Search stories..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                aria-label="Search stories"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  aria-label="Clear search"
                >
                  ×
                </button>
              )}
            </label>
          </div>

          {filteredArticles.length > 0 ? (
            <div className="sp-home-grid">
              {filteredArticles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          ) : (
            <div className="sp-home-empty">
              <span>⌕</span>
              <h3>No stories found</h3>
              <p>
                Try another search or select a different category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setActiveCategory('All');
                }}
              >
                Clear filters
              </button>
            </div>
          )}

          <div className="sp-home-latest__bottom">
            <a href="/stories" className="sp-home-outline-btn">
              Explore all stories <span>→</span>
            </a>
          </div>
        </div>
      </section>

      {/* EDITORIAL BANNER */}
      <section className="sp-home-editorial">
        <div className="sp-home-container">
          <div className="sp-home-editorial__inner">
            <div className="sp-home-editorial__content">
              <span className="sp-home-editorial__eyebrow">
                MORE THAN JUST WORDS
              </span>

              <h2>
                Good stories stay with you.
                <span> Great ideas move you forward.</span>
              </h2>

              <p>
                From technology and business to creativity and everyday
                life, StoryPress brings together perspectives that
                inform, inspire and encourage you to see things
                differently.
              </p>

              <a href="/about" className="sp-home-editorial__link">
                Get to know StoryPress <span>↗</span>
              </a>
            </div>

            <div className="sp-home-editorial__visual">
              <div className="sp-home-editorial__image">
                <img
                  src="https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1000&q=85"
                  alt="A creative workspace"
                  loading="lazy"
                />
              </div>

              <div className="sp-home-editorial__floating">
                <span>THE STORYPRESS WAY</span>
                <strong>Read. Discover. Grow.</strong>
                <div className="sp-home-editorial__floating-mark">S.</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="sp-home-newsletter">
        <div className="sp-home-container">
          <div className="sp-home-newsletter__inner">
            <div>
              <span className="sp-home-section-label">
                A GOOD READ, DELIVERED
              </span>
              <h2>Stay curious. Stay inspired.</h2>
              <p>
                Get interesting stories and fresh ideas delivered
                straight to your inbox.
              </p>
            </div>

            <form
              className="sp-home-newsletter__form"
              onSubmit={(event) => event.preventDefault()}
            >
              <label className="sp-home-newsletter__input">
                <span className="sp-home-sr-only">Email address</span>
                <input
                  type="email"
                  placeholder="Enter your email address"
                  required
                />
              </label>

              <button type="submit">
                Sign me up <span>→</span>
              </button>

              <small>
                A little inspiration. No unnecessary noise.
              </small>
            </form>
          </div>
        </div>
      </section>

    </main>
  );
}
