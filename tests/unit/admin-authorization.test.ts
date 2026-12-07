/**
 * @jest-environment node
 */

jest.mock("@/_lib/auth", () => ({ requireAdmin: jest.fn(), hashPassword: jest.fn() }));
jest.mock("@/_lib/db", () => ({ prisma: {} }));

import { requireAdmin } from "@/_lib/auth";
import { AppError } from "@/_lib/utils/errors";
import * as users from "@/app/api/users/route";
import * as user from "@/app/api/users/[id]/route";
import * as products from "@/app/api/products/route";
import * as product from "@/app/api/products/[id]/route";
import * as roles from "@/app/api/roles/route";
import { NextRequest } from "next/server";

const request = new NextRequest("http://localhost/api/test");
const params = { params: Promise.resolve({ id: "test" }) };
const handlers = [
  () => users.GET(),
  () => users.POST(request),
  () => user.GET(request, params),
  () => user.PUT(request, params),
  () => user.DELETE(request, params),
  () => products.GET(request),
  () => products.POST(request),
  () => product.GET(request, params),
  () => product.PUT(request, params),
  () => product.DELETE(request, params),
  () => roles.GET(),
];

it.each([401, 403])("blocks all administrative handlers with status %i", async (status) => {
  (requireAdmin as jest.Mock).mockRejectedValue(new AppError("Denied", status));
  for (const handler of handlers) {
    expect((await handler()).status).toBe(status);
  }
});
