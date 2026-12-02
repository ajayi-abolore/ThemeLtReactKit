
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import '../Assets/css/Home.css';
import { apiGet, resolveMediaUrl } from '../Assets/ApiRequest';

const POSTS_PER_PAGE = 6;

const getArticleImage = (article) => {
  const media = Array.isArray(article?.media)
    ? article.media
    : [];

  const image = media.find((item) =>
    item?.mimeType?.toLowerCase().startsWith('image/')
  );

  return resolveMediaUrl(image?.storagePath);
};

const formatDate = (dateString) => {
  if (!dateString) return '';

  const date = new Date(dateString.replace(' ', 'T'));

  if (Number.isNaN(date.getTime())) {
    return dateString;
  }

  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const getReadTime = (minutes) => {
  const value = Number(minutes) || 1;

  return `${value} min read`;
};

const getArticleUrl = (article) => {
  return `/stories/${encodeURIComponent(article.slug)}`;
};

const extractPosts = (response) => {
  const data = response?.responseData;

  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  return [];
};

const extractPagination = (response) => {
  return response?.responseData?.pagination || {
    totalItems: 0,
    totalPages: 1,
    currentPage: 1,
    itemsPerPage: POSTS_PER_PAGE,
    hasMore: false,
  };
};

const isFeaturedArticle = (article) => {
  return (
    Number(article?.isFeatured) === 1 ||
    article?.isFeatured === true ||
    String(article?.isFeatured).toLowerCase() === 'true'
  );
};

function ArticleCard({ article }) {
  const image = getArticleImage(article);

  return (
    <article className="sp-home-card">
      <a
        href={getArticleUrl(article)}
        className="sp-home-card__image-link"
        aria-label={`Read ${article.title}`}
      >
        {image && (
          <img
            className="sp-home-card__image"
            src={image}
            alt={article.title}
            loading="lazy"
          />
        )}

        <span className="sp-home-card__image-arrow" aria-hidden="true">
          ↗
        </span>
      </a>

      <div className="sp-home-card__content">
        <div className="sp-home-card__meta">
          <span className="sp-home-card__category">
            {article.category || 'Stories'}
          </span>

          <span className="sp-home-card__meta-dot">•</span>

          <span>{formatDate(article.date)}</span>
        </div>

        <h3>
          <a href={getArticleUrl(article)}>
            {article.title}
          </a>
        </h3>

        <p>{article.excerpt || ''}</p>

        <div className="sp-home-card__footer">
          <span>By {article.author || 'Unknown author'}</span>
          <span>{getReadTime(article.readingTime)}</span>
        </div>
      </div>
    </article>
  );
}

function FeaturedArticle({ article }) {
  if (!article) return null;

  const image = getArticleImage(article);

  return (
    <article className="sp-home-feature-main">
      <a
        href={getArticleUrl(article)}
        className="sp-home-feature-main__image"
      >
        {image && (
          <img
            src={image}
            alt={article.title}
            loading="lazy"
          />
        )}

        <span className="sp-home-feature-main__badge">
          Featured story
        </span>
      </a>

      <div className="sp-home-feature-main__content">
        <div className="sp-home-card__meta">
          <span className="sp-home-card__category">
            {article.category || 'Stories'}
          </span>

          <span className="sp-home-card__meta-dot">•</span>

          <span>{formatDate(article.date)}</span>
        </div>

        <h2>
          <a href={getArticleUrl(article)}>
            {article.title}
          </a>
        </h2>

        <p>{article.excerpt || ''}</p>

        <div className="sp-home-feature-main__byline">
          <span>By {article.author || 'Unknown author'}</span>
          <span>{getReadTime(article.readingTime)}</span>
        </div>
      </div>
    </article>
  );
}

function FeaturedStoryItem({ article }) {
  const image = getArticleImage(article);

  return (
    <article className="sp-home-feature-item">
      <a
        href={getArticleUrl(article)}
        className="sp-home-feature-item__image"
      >
        {image && (
          <img
            src={image}
            alt={article.title}
            loading="lazy"
          />
        )}
      </a>

      <div className="sp-home-feature-item__content">
        <span>{article.category || 'Stories'}</span>

        <h4>
          <a href={getArticleUrl(article)}>
            {article.title}
          </a>
        </h4>

        <small>By {article.author || 'Unknown author'}</small>
      </div>
    </article>
  );
}

export default function Home() {
  const [articles, setArticles] = useState([]);

  const [categories, setCategories] = useState([
    { id: null, name: 'All' },
  ]);

  const [activeCategory, setActiveCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  // Identifies the latest active request.
  const requestId = useRef(0);

  /*
   * LOAD CATEGORIES
   *
   * Categories are retrieved once.
   * Their IDs are retained for subsequent filtering.
   */
  useEffect(() => {
    let cancelled = false;

    const loadCategories = async () => {
      try {
        const response = await apiGet('/blogs/filter/categories');

        const responseData = response?.responseData;

        const categoryList = Array.isArray(responseData)
          ? responseData
          : Array.isArray(responseData?.data)
            ? responseData.data
            : [];

        const dynamicCategories = categoryList
          .map((category) => ({
            id: category.ltId,
            name: category.categoryName,
          }))
          .filter(
            (category) => category.id && category.name
          );

        if (!cancelled) {
          setCategories([
            { id: null, name: 'All' },
            ...dynamicCategories,
          ]);
        }
      } catch (err) {
        console.warn(
          'Unable to load blog categories:',
          err
        );
      }
    };

    loadCategories();

    return () => {
      cancelled = true;
    };
  }, []);

  /*
   * FETCH ARTICLES
   *
   * Uses the public MdBlog endpoint:
   * GET /blogs/filter/posts
   *
   * Supports:
   * - Search
   * - Category ID filtering
   * - Pagination
   * - Latest sorting
   */
  const fetchArticles = useCallback(
    async ({
      requestedPage = 1,
      append = false,
    } = {}) => {
      const currentRequestId = ++requestId.current;

      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setLoadingMore(false);
        setError('');
      }

      try {
        const params = new URLSearchParams();

        params.set('page', String(requestedPage));
        params.set('limit', String(POSTS_PER_PAGE));
        params.set('sort', 'latest');

        const search = searchTerm.trim();

        if (search) {
          params.set('q', search);
        }

        const selectedCategory = categories.find(
          (category) => category.name === activeCategory
        );

        if (selectedCategory?.id) {
          params.set(
            'category',
            String(selectedCategory.id)
          );
        }

        const response = await apiGet(
          `/blogs/filter/posts?${params.toString()}`
        );

        // Prevent older requests from overwriting newer results.
        if (currentRequestId !== requestId.current) {
          return;
        }

        const posts = extractPosts(response);
        const pageInfo = extractPagination(response);

        setArticles((previous) => {
          if (!append) {
            return posts;
          }

          // Append new records without duplicating existing posts.
          const combined = [...previous, ...posts];
          const uniquePosts = new Map();

          combined.forEach((article) => {
            const key = article.ltId || article.slug;

            if (key) {
              uniquePosts.set(key, article);
            }
          });

          return Array.from(uniquePosts.values());
        });

        setPagination(pageInfo);
        setPage(requestedPage);
      } catch (err) {
        if (currentRequestId !== requestId.current) {
          return;
        }

        console.error(
          'StoryPress posts request failed:',
          err
        );

        if (!append) {
          setArticles([]);
          setPagination(null);
        }

        setError(
          err?.message ||
            'Something went wrong while loading stories.'
        );
      } finally {
        if (currentRequestId === requestId.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [activeCategory, searchTerm, categories]
  );

  /*
   * RELOAD ARTICLES
   *
   * Reloads when search or category changes.
   * Debouncing prevents unnecessary requests while typing.
   */
  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchArticles({
        requestedPage: 1,
        append: false,
      });
    }, 350);

    return () => {
      clearTimeout(timeout);
    };
  }, [fetchArticles]);

  /*
   * FEATURED STORIES
   */
  const featuredArticles = useMemo(() => {
    return articles.filter(isFeaturedArticle);
  }, [articles]);

  const featuredArticle =
    featuredArticles[0] || articles[0] || null;

  const secondaryFeatured = useMemo(() => {
    return featuredArticles
      .filter(
        (article) =>
          article.ltId !== featuredArticle?.ltId
      )
      .slice(0, 3);
  }, [featuredArticles, featuredArticle]);

  /*
   * PREVENT FEATURED ARTICLE FROM REPEATING
   * IN THE LATEST STORIES GRID.
   */
  const latestArticles = useMemo(() => {
    return articles.filter(
      (article) =>
        article.ltId !== featuredArticle?.ltId
    );
  }, [articles, featuredArticle]);

  const storyCount =
    pagination?.totalItems ?? articles.length;

  const hasMore =
    pagination?.hasMore ??
    page < (pagination?.totalPages || 1);

  /*
   * LOAD MORE
   */
  const handleLoadMore = () => {
    if (loadingMore || loading || !hasMore) {
      return;
    }

    fetchArticles({
      requestedPage: page + 1,
      append: true,
    });
  };

  /*
   * CATEGORY FILTER
   */
  const handleCategoryChange = (category) => {
    if (category === activeCategory) {
      return;
    }

    setActiveCategory(category);
    setPage(1);
  };

  /*
   * CLEAR FILTERS
   */
  const clearFilters = () => {
    setSearchTerm('');
    setActiveCategory('All');
  };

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

            {/* Main featured article */}
            {featuredArticle ? (
              <FeaturedArticle article={featuredArticle} />
            ) : (
              !loading && (
                <div className="sp-home-feature-main">
                  <div className="sp-home-feature-main__content">
                    <h2>Discover your next favourite story.</h2>
                    <p>
                      Fresh stories and perspectives are coming soon.
                    </p>
                  </div>
                </div>
              )
            )}

            {/* Featured stories list */}
            <div className="sp-home-feature-list">
              <div className="sp-home-feature-list__heading">
                <h3>Also worth reading</h3>
                <span>Editor's picks</span>
              </div>

              {secondaryFeatured.length > 0 ? (
                secondaryFeatured.map((article) => (
                  <FeaturedStoryItem
                    article={article}
                    key={article.ltId}
                  />
                ))
              ) : (
                !loading && (
                  <p>
                    Explore our latest stories for more inspiration.
                  </p>
                )
              )}

              <a
                href="#latest-stories"
                className="sp-home-feature-list__more"
              >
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
              <strong>
                {String(storyCount).padStart(2, '0')}
              </strong>
              <span>Stories</span>
            </div>
          </div>

          {/* CATEGORY FILTER + SEARCH */}
          <div className="sp-home-toolbar">
            <div
              className="sp-home-categories"
              aria-label="Filter stories"
            >
              {categories.map((category) => (
                <button
                  type="button"
                  key={category.id || 'all'}
                  className={
                    activeCategory === category.name
                      ? 'sp-home-category-btn is-active'
                      : 'sp-home-category-btn'
                  }
                  onClick={() =>
                    handleCategoryChange(category.name)
                  }
                >
                  {category.name}
                </button>
              ))}
            </div>

            <label className="sp-home-search">
              <span
                className="sp-home-search__icon"
                aria-hidden="true"
              >
                ⌕
              </span>

              <input
                type="search"
                placeholder="Search stories..."
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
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

          {/* LOADING */}
          {loading && (
            <div className="sp-home-empty">
              <p>Discovering stories...</p>
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="sp-home-empty">
              <h3>Unable to load stories</h3>
              <p>{error}</p>

              <button
                type="button"
                onClick={() =>
                  fetchArticles({
                    requestedPage: 1,
                    append: false,
                  })
                }
              >
                Try again
              </button>
            </div>
          )}

          {/* ARTICLES */}
          {!loading && !error && latestArticles.length > 0 && (
            <div className="sp-home-grid">
              {latestArticles.map((article) => (
                <ArticleCard
                  key={article.ltId || article.slug}
                  article={article}
                />
              ))}
            </div>
          )}

          {/* EMPTY STATE */}
          {!loading &&
            !error &&
            articles.length === 0 && (
              <div className="sp-home-empty">
                <span>⌕</span>

                <h3>No stories found</h3>

                <p>
                  Try another search or select a different category.
                </p>

                <button
                  type="button"
                  onClick={clearFilters}
                >
                  Clear filters
                </button>
              </div>
            )}

          {/* LOAD MORE */}
          {!loading &&
            !error &&
            articles.length > 0 &&
            hasMore && (
              <div className="sp-home-latest__bottom">
                <button
                  type="button"
                  className="sp-home-outline-btn"
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                >
                  {loadingMore
                    ? 'Loading stories...'
                    : 'Load more stories'}

                  <span>
                    {loadingMore ? '…' : '↓'}
                  </span>
                </button>
              </div>
            )}

          {/* END OF LIST */}
          {!loading &&
            !error &&
            articles.length > 0 &&
            !hasMore && (
              <div className="sp-home-latest__bottom">
                <a
                  href="/stories"
                  className="sp-home-outline-btn"
                >
                  Explore all stories <span>→</span>
                </a>
              </div>
            )}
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

              <a
                href="/about"
                className="sp-home-editorial__link"
              >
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

                <div className="sp-home-editorial__floating-mark">
                  S.
                </div>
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
                <span className="sp-home-sr-only">
                  Email address
                </span>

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
