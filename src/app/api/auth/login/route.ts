import { NextRequest, NextResponse } from "next/server";
import { verifyCredentials, signToken, setAuthCookie, createSession } from "@/_lib/auth";
import { loginSchema, handleApiError } from "@/_lib/utils";
import { rateLimit } from "@/_lib/security";

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimit(request, "login");
    if (limited) return limited;
    const body = await request.json();
    const { email, password } = loginSchema.parse(body);

    const user = await verifyCredentials(email, password);
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const token = signToken({
      sub: user.id,
      email: user.email,
      role: user.roleName,
    });

    if (!await createSession(user.id, token, user.passwordHash)) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }
    await setAuthCookie(token);

    return NextResponse.json({
      user: { id: user.id, email: user.email, name: user.name, role: user.roleName },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
