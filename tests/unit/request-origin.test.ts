/**
 * @jest-environment node
 */

import { NextRequest } from "next/server";
import { middleware } from "@/middleware";

describe("API origin protection", () => {
  const originalNodeEnv = process.env.NODE_ENV;
  const originalOrigin = process.env.APP_ORIGIN;

  afterEach(() => {
    Object.defineProperty(process.env, "NODE_ENV", { value: originalNodeEnv, configurable: true, writable: true });
    if (originalOrigin === undefined) delete process.env.APP_ORIGIN;
    else process.env.APP_ORIGIN = originalOrigin;
  });

  function post(origin?: string) {
    return middleware(new NextRequest("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: origin ? { origin } : {},
    }));
  }

  it("allows same-origin mutations and blocks cross-origin or missing origins", () => {
    expect(post("http://localhost:3000").status).toBe(200);
    expect(post("http://attacker.example").status).toBe(403);
    expect(post().status).toBe(403);
  });

  it("requires the configured HTTPS origin behind the production proxy", () => {
    Object.defineProperty(process.env, "NODE_ENV", { value: "production", configurable: true, writable: true });
    process.env.APP_ORIGIN = "https://shop.example";
    expect(post("https://shop.example").status).toBe(200);
    expect(post("http://localhost:3000").status).toBe(403);
  });
});
