import { NextResponse } from "next/server";
import { AuthController } from "@/controllers/AuthController";
import { getCurrentSession } from "@/infrastructure/auth/SessionService";
import { getRepositories } from "@/infrastructure/database/DatabaseFactory";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  const repos = await getRepositories();
  const controller = new AuthController(repos.users);
  const user = await controller.getMe(session.userId);
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({ user, driver: repos.driver });
}
