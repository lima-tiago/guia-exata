import { NextResponse } from "next/server";
import { AuthController } from "@/controllers/AuthController";
import { SESSION_COOKIE_NAME } from "@/infrastructure/auth/SessionService";
import { getRepositories } from "@/infrastructure/database/DatabaseFactory";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
      remember?: boolean;
    };
    const repos = await getRepositories();
    const controller = new AuthController(repos.users);
    const result = await controller.login(
      body.email ?? "",
      body.password ?? "",
      body.remember !== false
    );

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 401 });
    }

    const res = NextResponse.json({ user: result.user, driver: repos.driver });
    res.cookies.set(SESSION_COOKIE_NAME, result.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: body.remember === false ? 60 * 60 * 12 : 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erro ao autenticar." },
      { status: 500 }
    );
  }
}
