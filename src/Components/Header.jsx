
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { apiGet } from '../Assets/ApiRequest';
import '../Assets/css/Header.css';

function Icon({ name, size = 20 }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };

  const paths = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>,
    moon: <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    arrow: <><path d="M5 12h14M12 5l7 7-7 7" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    chevron: <path d="m6 9 6 6 6-6" />,
  };

  return <svg {...common}>{paths[name]}</svg>;
}

/* =====================================================
   DYNAMIC NAVIGATION URL RESOLVER
===================================================== */

function getSiteMenuUrl(item) {
  const route = String(item?.routePath || '').trim();

  if (!route || route === '#') return '#';

  try {
    const isExternal = Number(item?.isExternal) === 1;

    if (isExternal) {
      const externalUrl = new URL(route);

      if (!['http:', 'https:'].includes(externalUrl.protocol)) {
        return '#';
      }

      return externalUrl.href;
    }

    const config = window.LT_CONFIG || {};

    let siteBase = config.siteBase;

    if (!siteBase) {
      const hostPath = String(config.siteHostAddress || '').trim();

      siteBase = hostPath
        ? new URL(
            hostPath.replace(/^\/?/, '/'),
            window.location.origin
          ).href
        : window.location.origin;
    }

    const normalizedBase = siteBase.endsWith('/')
      ? siteBase
      : `${siteBase}/`;

    const normalizedRoute = route.replace(/^\/+/, '');

    const resolvedUrl = new URL(normalizedRoute, normalizedBase);

    if (!['http:', 'https:'].includes(resolvedUrl.protocol)) {
      return '#';
    }

    return resolvedUrl.href;
  } catch (error) {
    console.error('Invalid navigation URL:', route, error);
    return '#';
  }
}

function getMenuTarget(item) {
  return String(item?.target || '_self').toLowerCase() === '_blank'
    ? '_blank'
    : '_self';
}

/* =====================================================
   DROPDOWN CONTENT
===================================================== */

function DropdownItems({ items, onNavigate }) {
  if (!Array.isArray(items)) return null;

  return items.map((item, index) => {
    const children = Array.isArray(item.children)
      ? item.children
      : [];

    const hasChildren = children.length > 0;
    const href = getSiteMenuUrl(item);
    const target = getMenuTarget(item);

    return (
      <li
        key={item.ltId || item.menuId || `${item.menuName}-${index}`}
        className={`sp-nav-dropdown__item ${hasChildren ? 'has-children' : ''}`}
      >
        <a
          href={href}
          target={target}
          rel={target === '_blank' ? 'noopener noreferrer' : undefined}
          className="sp-nav-dropdown__link"
          onClick={event => {
            if (href === '#') {
              event.preventDefault();
            }

            onNavigate();
          }}
        >
          <span>{item.menuName}</span>

          {hasChildren && (
            <span className="sp-nav-dropdown__nested-arrow">
              ›
            </span>
          )}
        </a>

        {hasChildren && (
          <ul className="sp-nav-dropdown__nested">
            <DropdownItems
              items={children}
              onNavigate={onNavigate}
            />
          </ul>
        )}
      </li>
    );
  });
}

/* =====================================================
   MAIN HEADER
===================================================== */

export default function Header() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('storypress-theme') || 'light';
    } catch {
      return 'light';
    }
  });

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const [navLinks, setNavLinks] = useState([]);
  const [openDropdown, setOpenDropdown] = useState(null);

  /* =====================================================
     LOAD LIFE TECH NAVIGATION
  ===================================================== */

  useEffect(() => {
    let active = true;

    async function loadNavigationMenus() {
      try {
        const result = await apiGet('/menus/is-navigation');

        if (
          !active ||
          String(result.responseCategory) !== '200' ||
          !Array.isArray(result.responseData)
        ) {
          return;
        }

        setNavLinks(result.responseData);
      } catch (error) {
        console.error('Unable to load navigation menus:', error);

        if (active) {
          setNavLinks([]);
        }
      }
    }

    loadNavigationMenus();

    return () => {
      active = false;
    };
  }, []);

  /* =====================================================
     THEME MANAGEMENT
  ===================================================== */

  useEffect(() => {
    document.documentElement.dataset.storyTheme = theme;

    try {
      localStorage.setItem('storypress-theme', theme);
    } catch {
      // Theme remains active for the current page.
    }
  }, [theme]);

  /* =====================================================
     DROPDOWN POSITIONING
  ===================================================== */

  const showDropdown = (item, event) => {
    event.preventDefault();
    event.stopPropagation();

    const rect = event.currentTarget
      .closest('.sp-nav__item')
      ?.getBoundingClientRect();

    if (!rect) return;

    const dropdownWidth = Math.min(250, window.innerWidth - 24);

    const left = Math.max(
      12,
      Math.min(rect.left, window.innerWidth - dropdownWidth - 12)
    );

    setOpenDropdown(current => {
      if (current?.id === item.ltId) {
        return null;
      }

      return {
        id: item.ltId,
        name: item.menuName,
        items: item.children || [],
        top: rect.bottom + 8,
        left,
        width: dropdownWidth,
      };
    });
  };

  /* =====================================================
     OUTSIDE CLICK, ESCAPE AND VIEWPORT HANDLING

     IMPORTANT:
     Scrolling INSIDE the dropdown does not close it.
     Scrolling the page still closes it.
  ===================================================== */

  useEffect(() => {
    function handleOutsideClick(event) {
      const target =
        event.target instanceof Element
          ? event.target
          : null;

      if (
        !target?.closest('[data-sp-nav-dropdown]') &&
        !target?.closest('[data-sp-nav-toggle]')
      ) {
        setOpenDropdown(null);
      }

      if (!target?.closest('[data-notification-area]')) {
        setNotificationsOpen(false);
      }

      if (!target?.closest('[data-search-area]')) {
        setSearchOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === 'Escape') {
        setOpenDropdown(null);
        setNotificationsOpen(false);
        setSearchOpen(false);
        setMobileOpen(false);
      }
    }

    function handleViewportResize() {
      setOpenDropdown(null);
    }

    function handleViewportScroll(event) {
      const target =
        event.target instanceof Element
          ? event.target
          : null;

      // Ignore scroll events originating inside the dropdown.
      if (target?.closest('[data-sp-nav-dropdown]')) {
        return;
      }

      // Close when the page or another scrollable area moves.
      setOpenDropdown(null);
    }

    document.addEventListener('click', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);

    window.addEventListener('resize', handleViewportResize);

    // Capture scroll events, but ignore the dropdown's own scrolling.
    window.addEventListener('scroll', handleViewportScroll, true);

    return () => {
      document.removeEventListener('click', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);

      window.removeEventListener('resize', handleViewportResize);

      window.removeEventListener(
        'scroll',
        handleViewportScroll,
        true
      );
    };
  }, []);

  /* =====================================================
     HEADER ACTIONS
  ===================================================== */

  const toggleTheme = () => {
    setTheme(current =>
      current === 'light' ? 'dark' : 'light'
    );
  };

  const closeMobileMenu = () => {
    setMobileOpen(false);
    setOpenDropdown(null);
  };

  const closeDropdown = () => {
    setOpenDropdown(null);
  };

  return (
    <header className="sp-header">
      <div className="sp-header__container">

        <a href="/" className="sp-brand" aria-label="StoryPress home">
          StoryPress<span>.</span>
        </a>

        {/* DYNAMIC HORIZONTAL NAVIGATION */}

        <nav
          className={`sp-nav ${mobileOpen ? 'is-open' : ''}`}
          aria-label="Main navigation"
        >
          <ul className="sp-nav__list">
            {navLinks.map((item, index) => {
              const children = Array.isArray(item.children)
                ? item.children
                : [];

              const hasChildren = children.length > 0;
              const href = getSiteMenuUrl(item);
              const target = getMenuTarget(item);
              const isOpen = openDropdown?.id === item.ltId;

              return (
                <li
                  key={item.ltId || item.menuId || `${item.menuName}-${index}`}
                  className={`sp-nav__item ${hasChildren ? 'has-children' : ''}`}
                >
                  <a
                    href={href}
                    target={target}
                    rel={target === '_blank' ? 'noopener noreferrer' : undefined}
                    className={`sp-nav__link ${isOpen ? 'is-active' : ''}`}
                    onClick={event => {
                      if (href === '#' && hasChildren) {
                        showDropdown(item, event);
                        return;
                      }

                      if (href === '#') {
                        event.preventDefault();
                      }

                      closeMobileMenu();
                    }}
                  >
                    {item.menuName}
                  </a>

                  {hasChildren && (
                    <button
                      type="button"
                      className={`sp-nav__dropdown-toggle ${isOpen ? 'is-open' : ''}`}
                      aria-label={`Toggle ${item.menuName} submenu`}
                      aria-expanded={isOpen}
                      data-sp-nav-toggle
                      onClick={event => showDropdown(item, event)}
                    >
                      <Icon name="chevron" size={14} />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        {/* DROPDOWN RENDERED OUTSIDE THE SCROLLING NAV */}

        {openDropdown && createPortal(
          <div
            className="sp-nav-dropdown"
            data-sp-nav-dropdown
            style={{
              position: 'fixed',
              top: openDropdown.top,
              left: openDropdown.left,
              width: openDropdown.width,
            }}
          >
            <div className="sp-nav-dropdown__heading">
              {openDropdown.name}
            </div>

            <ul className="sp-nav-dropdown__list">
              <DropdownItems
                items={openDropdown.items}
                onNavigate={closeDropdown}
              />
            </ul>
          </div>,
          document.body
        )}

        {/* STATIC HEADER ACTIONS */}

        <div className="sp-header__actions">

          <div className="sp-search-area" data-search-area>
            {searchOpen && (
              <form
                className="sp-search-panel"
                onSubmit={event => event.preventDefault()}
              >
                <Icon name="search" size={17} />

                <input
                  type="search"
                  placeholder="Search stories..."
                  aria-label="Search stories"
                  autoFocus
                />
              </form>
            )}

            <button
              type="button"
              className={`sp-icon-button ${searchOpen ? 'is-active' : ''}`}
              aria-label="Search"
              aria-expanded={searchOpen}
              onClick={() => {
                setSearchOpen(current => !current);
                setNotificationsOpen(false);
              }}
            >
              <Icon name="search" />
            </button>
          </div>

          <button
            type="button"
            className="sp-icon-button"
            onClick={toggleTheme}
            aria-label={
              theme === 'light'
                ? 'Switch to dark mode'
                : 'Switch to light mode'
            }
            title={
              theme === 'light'
                ? 'Switch to dark mode'
                : 'Switch to light mode'
            }
          >
            <Icon name={theme === 'light' ? 'sun' : 'moon'} />
          </button>

          <div
            className="sp-notification-area"
            data-notification-area
          >
            <button
              type="button"
              className={`sp-icon-button sp-notification-button ${
                notificationsOpen ? 'is-active' : ''
              }`}
              aria-label="Notifications"
              aria-expanded={notificationsOpen}
              onClick={() => {
                setNotificationsOpen(current => !current);
                setSearchOpen(false);
              }}
            >
              <Icon name="bell" />
              <span className="sp-notification-dot" />
            </button>

            {notificationsOpen && (
              <div className="sp-notification-panel">
                <div className="sp-notification-panel__header">
                  <div>
                    <h3>Notifications</h3>
                    <p>Stay updated with StoryPress</p>
                  </div>

                  <span className="sp-notification-count">0</span>
                </div>

                <div className="sp-notification-empty">
                  <span className="sp-notification-empty__icon">
                    <Icon name="bell" size={25} />
                  </span>

                  <h4>You're all caught up!</h4>
                  <p>There are no new notifications right now.</p>
                </div>

                <div className="sp-notification-panel__footer">
                  <span>StoryPress updates</span>
                  <Icon name="check" size={15} />
                </div>
              </div>
            )}
          </div>

          <a href="/stories" className="sp-explore-button">
            Explore Stories
            <Icon name="arrow" size={17} />
          </a>

          <button
            type="button"
            className="sp-mobile-toggle"
            aria-label={
              mobileOpen
                ? 'Close navigation menu'
                : 'Open navigation menu'
            }
            aria-expanded={mobileOpen}
            onClick={() => {
              setMobileOpen(current => !current);
              setOpenDropdown(null);
            }}
          >
            <Icon name={mobileOpen ? 'close' : 'menu'} size={23} />
          </button>

        </div>
      </div>
    </header>
  );
}
