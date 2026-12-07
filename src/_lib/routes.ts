/**
 * Centralized route definitions and URL builder utilities.
 *
 * Provides type-safe route constants and a helper to build API URLs
 * with path parameters and query strings. Designed to scale as
 * the app grows — add new route groups as new modules are created.
 */

// ---------------------------------------------------------------------------
// Page routes (client-side navigation)
// ---------------------------------------------------------------------------

export const routes = {
  home: "/",
  login: "/login",
  catalog: "/catalogo",

  admin: {
    dashboard: "/admin/dashboard",
    users: "/admin/users",
    userDetail: (id: string) => `/admin/users/${encodeURIComponent(id)}`,
    products: "/admin/products",
    productDetail: (id: string) => `/admin/products/${encodeURIComponent(id)}`,
  },
} as const;

// ---------------------------------------------------------------------------
// API routes
// ---------------------------------------------------------------------------

export const apiRoutes = {
  auth: {
    login: "/api/auth/login",
    logout: "/api/auth/logout",
    register: "/api/auth/register",
    me: "/api/auth/me",
  },

  users: {
    list: "/api/users",
    detail: (id: string) => `/api/users/${encodeURIComponent(id)}`,
  },

  roles: {
    list: "/api/roles",
  },

  products: {
    list: "/api/products",
    detail: (id: string) => `/api/products/${encodeURIComponent(id)}`,
  },
} as const;

// ---------------------------------------------------------------------------
// URL builder
// ---------------------------------------------------------------------------

interface BuildUrlOptions {
  /** Query string parameters — nullish values are omitted. */
  query?: Record<string, string | number | boolean | null | undefined>;
}

/**
 * Build a fully-qualified relative URL from a base path and optional query params.
 *
 * @example
 * buildUrl("/api/users", { query: { page: 1, search: "admin" } })
 * // → "/api/users?page=1&search=admin"
 *
 * buildUrl(apiRoutes.users.detail("abc-123"))
 * // → "/api/users/abc-123"
 */
export function buildUrl(base: string, options?: BuildUrlOptions): string {
  const { query } = options ?? {};

  if (!query) return base;

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value != null) {
      params.set(key, String(value));
    }
  }

  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}
