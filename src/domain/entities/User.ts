export interface ClinicDefaults {
  clinicName: string;
  clinicCode: string;
  clinicCro: string;
  clinicCnes: string;
  ufIbge: string;
  cbos: string;
}

export interface User extends ClinicDefaults {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  cro: string;
  role: "dentist" | "admin";
  createdAt: string;
}

export type PublicUser = Omit<User, "passwordHash">;

export function toPublicUser(user: User): PublicUser {
  const { passwordHash: _passwordHash, ...rest } = user;
  void _passwordHash;
  return rest;
}
