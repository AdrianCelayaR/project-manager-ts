import { routes, apiRoutes, buildUrl } from "@/_lib/routes";

describe("routes", () => {
  it("has correct static page routes", () => {
    expect(routes.home).toBe("/");
    expect(routes.login).toBe("/login");
    expect(routes.admin.dashboard).toBe("/admin/dashboard");
    expect(routes.admin.users).toBe("/admin/users");
    expect(routes.admin.products).toBe("/admin/products");
  });

  it("generates dynamic page routes with encoded ids", () => {
    expect(routes.admin.userDetail("abc-123")).toBe("/admin/users/abc-123");
    expect(routes.admin.productDetail("x/y")).toBe("/admin/products/x%2Fy");
  });
});

describe("apiRoutes", () => {
  it("has correct auth routes", () => {
    expect(apiRoutes.auth.login).toBe("/api/auth/login");
    expect(apiRoutes.auth.logout).toBe("/api/auth/logout");
    expect(apiRoutes.auth.register).toBe("/api/auth/register");
    expect(apiRoutes.auth.me).toBe("/api/auth/me");
  });

  it("has correct resource routes", () => {
    expect(apiRoutes.users.list).toBe("/api/users");
    expect(apiRoutes.users.detail("u1")).toBe("/api/users/u1");
    expect(apiRoutes.roles.list).toBe("/api/roles");
    expect(apiRoutes.products.list).toBe("/api/products");
    expect(apiRoutes.products.detail("p1")).toBe("/api/products/p1");
  });
});

describe("buildUrl", () => {
  it("returns base path when no options", () => {
    expect(buildUrl("/api/users")).toBe("/api/users");
  });

  it("appends query string parameters", () => {
    const url = buildUrl("/api/users", { query: { page: 1, search: "admin" } });
    expect(url).toContain("page=1");
    expect(url).toContain("search=admin");
    expect(url).toStartWith("/api/users?");
  });

  it("omits null and undefined query params", () => {
    const url = buildUrl("/api/products", {
      query: { page: 1, search: null, filter: undefined },
    });
    expect(url).toBe("/api/products?page=1");
  });

  it("returns base when all query params are nullish", () => {
    const url = buildUrl("/api/products", {
      query: { search: null, filter: undefined },
    });
    expect(url).toBe("/api/products");
  });

  it("converts boolean and number values", () => {
    const url = buildUrl("/api/items", {
      query: { active: true, limit: 50 },
    });
    expect(url).toContain("active=true");
    expect(url).toContain("limit=50");
  });
});

// Custom matcher for toStartWith
expect.extend({
  toStartWith(received: string, prefix: string) {
    const pass = received.startsWith(prefix);
    return {
      pass,
      message: () => `expected "${received}" to start with "${prefix}"`,
    };
  },
});

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace jest {
    interface Matchers<R> {
      toStartWith(prefix: string): R;
    }
  }
}
