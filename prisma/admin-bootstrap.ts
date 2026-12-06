import bcrypt from "bcryptjs";

export type AdminUserRecord = {
  id: string;
  email: string;
  passwordHash: string;
  role: string;
};

export type AdminBootstrapDeps = {
  findByEmail: (email: string) => Promise<AdminUserRecord | null>;
  createAdmin: (input: {
    email: string;
    passwordHash: string;
    name: string;
    role: "ADMIN";
  }) => Promise<AdminUserRecord>;
  hashPassword?: (password: string) => Promise<string>;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Reject empty/weak bootstrap passwords. Does not log the value. */
export function assertSecureAdminPassword(password: string): void {
  if (!password || password.trim().length < 12) {
    throw new Error(
      "ADMIN_PASSWORD is required and must be at least 12 characters when creating an admin.",
    );
  }
  const lower = password.toLowerCase();
  const bannedExact = new Set(["changemenow1!", "password", "admin123", "password123"]);
  if (bannedExact.has(lower)) {
    throw new Error("ADMIN_PASSWORD is too weak; choose a unique strong secret.");
  }
}

export function requireAdminEmail(raw: string | undefined): string {
  const email = raw?.trim();
  if (!email) {
    throw new Error("ADMIN_EMAIL is required for secure admin bootstrap (no defaults).");
  }
  if (!EMAIL_RE.test(email)) {
    throw new Error("ADMIN_EMAIL must be a valid email address.");
  }
  return email.toLowerCase();
}

/**
 * Create admin only when missing. Never overwrite passwordHash or role on an existing user.
 * Returns whether a new admin was created.
 */
export async function ensureAdminUser(
  env: { ADMIN_EMAIL?: string; ADMIN_PASSWORD?: string },
  deps: AdminBootstrapDeps,
): Promise<{ created: boolean; email: string; id: string }> {
  const email = requireAdminEmail(env.ADMIN_EMAIL);
  const existing = await deps.findByEmail(email);
  if (existing) {
    // Existing credentials and role are left untouched on repeated seeds.
    return { created: false, email: existing.email, id: existing.id };
  }

  const password = env.ADMIN_PASSWORD;
  if (!password) {
    throw new Error(
      "ADMIN_PASSWORD is required to create the initial admin user (no fallback secrets).",
    );
  }
  assertSecureAdminPassword(password);
  const hashPassword = deps.hashPassword ?? ((p: string) => bcrypt.hash(p, 12));
  const passwordHash = await hashPassword(password);
  const created = await deps.createAdmin({
    email,
    passwordHash,
    name: "Site Admin",
    role: "ADMIN",
  });
  return { created: true, email: created.email, id: created.id };
}
