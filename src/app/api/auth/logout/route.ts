import { NextRequest, NextResponse } from "next/server";
import { getAuthCookie, clearAuthCookie, invalidateSession } from "@/_lib/auth";
import { handleApiError } from "@/_lib/utils";

export async function POST(request: NextRequest) {
  try {
    const token = await getAuthCookie();
    if (token) {
      await invalidateSession(token);
    }
    await clearAuthCookie();

    // If the request comes from a form submission or wants a redirect, redirect to login
    const accept = request.headers.get("accept") || "";
    const contentType = request.headers.get("content-type") || "";
    const isFormSubmission = contentType.includes("application/x-www-form-urlencoded") ||
      (!contentType.includes("application/json") && accept.includes("text/html"));

    if (isFormSubmission) {
      return NextResponse.redirect(new URL("/login?loggedOut=1", request.url));
    }

    return NextResponse.json({ message: "Logged out successfully" });
  } catch (error) {
    return handleApiError(error);
  }
}
