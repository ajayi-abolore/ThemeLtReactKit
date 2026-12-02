
const getApiBaseUrl = () => {
  const baseUrl =
    window.LT_CONFIG?.baseUrl ||
    import.meta.env.VITE_API_BASE_URL ||
    '/backend';

  return baseUrl.replace(/\/+$/, '');
};

const getAuthToken = () => {
  return (
    window.LT_CONFIG?.token ||
    (
      window.LT_CONFIG?.tokenName
        ? localStorage.getItem(window.LT_CONFIG.tokenName)
        : null
    )
  );
};

/*
 * IMPORTANT:
 * Use a plain JavaScript object for headers.
 * This is the same approach that fixed the
 * HTTP_ACCEPT issue in ThemeStory.
 */
const getHeaders = () => {
  const headers = {
    Accept: 'application/json',
  };

  const token = getAuthToken();

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
};

/*
 * CENTRAL API REQUEST
 */
export async function apiRequest(endpoint, options = {}) {
  const baseUrl = getApiBaseUrl();

  const path = endpoint.startsWith('/')
    ? endpoint
    : `/${endpoint}`;

  const customHeaders = options.headers
    ? Object.fromEntries(
        new Headers(options.headers).entries()
      )
    : {};

  const headers = {
    ...customHeaders,
    ...getHeaders(),
    Accept: 'application/json',
  };

  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers,
    credentials: options.credentials || 'same-origin',
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      result?.responseResult ||
      `HTTP error: ${response.status}`
    );
  }

  if (
    !result ||
    String(result.responseCategory) !== '200'
  ) {
    throw new Error(
      result?.responseResult ||
      'LifeTechOCMS API request failed'
    );
  }

  return result;
}

/*
 * GET REQUEST
 */
export async function apiGet(endpoint, options = {}) {
  return apiRequest(endpoint, {
    ...options,
    method: 'GET',
  });
}

/*
 * MEDIA URL RESOLVER
 */
export const resolveMediaUrl = (path) => {
  if (!path) return '';

  if (/^(https?:\/\/|data:|blob:)/i.test(path)) {
    return path;
  }

  const configuredSiteBase = window.LT_CONFIG?.siteBase;

  const apiBase = getApiBaseUrl();

  const siteBase = (
    configuredSiteBase ||
    apiBase.replace(/\/api\/v1\/v2\/?$/i, '') ||
    window.location.origin
  ).replace(/\/+$/, '');

  return `${siteBase}/${path.replace(/^\/+/, '')}`;
};
