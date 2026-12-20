import { toPublicUser, type PublicUser } from "@/domain/entities/User";
import type { IUserRepository } from "@/domain/repositories/IUserRepository";
import { signSession, verifyPassword } from "@/infrastructure/auth/SessionService";

export class AuthController {
  constructor(private readonly userRepo: IUserRepository) {}

  async login(
    email: string,
    password: string,
    remember = true
  ): Promise<
    | { ok: true; user: PublicUser; token: string }
    | { ok: false; error: string }
  > {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      return { ok: false, error: "Preencha e-mail e senha." };
    }

    const user = await this.userRepo.findByEmail(cleanEmail);
    if (!user) {
      return { ok: false, error: "E-mail ou senha inválidos." };
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return { ok: false, error: "E-mail ou senha inválidos." };
    }

    const token = await signSession(
      { userId: user.id, email: user.email, name: user.name },
      remember
    );
    return { ok: true, user: toPublicUser(user), token };
  }

  async getMe(userId: string): Promise<PublicUser | null> {
    const user = await this.userRepo.findById(userId);
    return user ? toPublicUser(user) : null;
  }
}
