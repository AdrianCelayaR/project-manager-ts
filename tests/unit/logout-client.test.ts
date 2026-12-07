/**
 * @jest-environment node
 */

import { logoutAndRedirect } from "@/_lib/auth/logout-client";

afterEach(() => jest.restoreAllMocks());

it("reports an HTTP logout failure without navigating", async () => {
  jest.spyOn(global, "fetch").mockResolvedValue(new Response(null, { status: 503 }));
  await expect(logoutAndRedirect()).rejects.toThrow("Logout failed with status 503");
});

it("reports a network failure without navigating", async () => {
  jest.spyOn(global, "fetch").mockRejectedValue(new Error("Network unavailable"));
  await expect(logoutAndRedirect()).rejects.toThrow("Network unavailable");
});
