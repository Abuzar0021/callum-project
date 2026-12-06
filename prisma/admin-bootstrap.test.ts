import { describe, expect, it, vi } from "vitest";
import {
  assertSecureAdminPassword,
  ensureAdminUser,
  requireAdminEmail,
} from "./admin-bootstrap";

describe("admin bootstrap security", () => {
  it("rejects missing or invalid ADMIN_EMAIL (no defaults)", () => {
    expect(() => requireAdminEmail(undefined)).toThrow(/ADMIN_EMAIL is required/);
    expect(() => requireAdminEmail("")).toThrow(/ADMIN_EMAIL is required/);
    expect(() => requireAdminEmail("not-an-email")).toThrow(/valid email/);
  });

  it("rejects weak bootstrap passwords without echoing them", () => {
    expect(() => assertSecureAdminPassword("short")).toThrow(/12 characters/);
    expect(() => assertSecureAdminPassword("ChangeMeNow1!")).toThrow(/too weak/);
    try {
      assertSecureAdminPassword("ChangeMeNow1!");
    } catch (error) {
      expect(String(error)).not.toMatch(/ChangeMeNow1!/);
    }
  });

  it("creates admin only when absent", async () => {
    const createAdmin = vi.fn(async (input: {
      email: string;
      passwordHash: string;
      name: string;
      role: "ADMIN";
    }) => ({
      id: "new",
      email: input.email,
      passwordHash: input.passwordHash,
      role: input.role,
    }));
    const hashPassword = vi.fn(async () => "hashed-once");

    const result = await ensureAdminUser(
      {
        ADMIN_EMAIL: "owner@example.com",
        ADMIN_PASSWORD: "Unique-Strong-Secret-99",
      },
      {
        findByEmail: async () => null,
        createAdmin,
        hashPassword,
      },
    );

    expect(result.created).toBe(true);
    expect(createAdmin).toHaveBeenCalledTimes(1);
    expect(hashPassword).toHaveBeenCalledTimes(1);
    expect(createAdmin.mock.calls[0][0]).toMatchObject({
      email: "owner@example.com",
      passwordHash: "hashed-once",
      role: "ADMIN",
    });
  });

  it("never overwrites passwordHash or role on repeated seeding", async () => {
    const existing = {
      id: "u1",
      email: "owner@example.com",
      passwordHash: "original-hash",
      role: "ADMIN",
    };
    const createAdmin = vi.fn();
    const hashPassword = vi.fn(async () => "should-not-run");

    const first = await ensureAdminUser(
      {
        ADMIN_EMAIL: "owner@example.com",
        ADMIN_PASSWORD: "Unique-Strong-Secret-99",
      },
      {
        findByEmail: async () => existing,
        createAdmin,
        hashPassword,
      },
    );
    const second = await ensureAdminUser(
      {
        ADMIN_EMAIL: "owner@example.com",
        ADMIN_PASSWORD: "Different-Strong-Secret-99",
      },
      {
        findByEmail: async () => existing,
        createAdmin,
        hashPassword,
      },
    );

    expect(first).toEqual({ created: false, email: "owner@example.com", id: "u1" });
    expect(second).toEqual({ created: false, email: "owner@example.com", id: "u1" });
    expect(createAdmin).not.toHaveBeenCalled();
    expect(hashPassword).not.toHaveBeenCalled();
  });

  it("fails closed when creating admin without ADMIN_PASSWORD", async () => {
    await expect(
      ensureAdminUser(
        { ADMIN_EMAIL: "owner@example.com" },
        {
          findByEmail: async () => null,
          createAdmin: async () => {
            throw new Error("should not create");
          },
        },
      ),
    ).rejects.toThrow(/ADMIN_PASSWORD is required/);
  });

  it("seed source must not ship hardcoded admin credential fallbacks", async () => {
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    const seedPath = path.join(process.cwd(), "prisma/seed.ts");
    const source = await fs.readFile(seedPath, "utf8");
    expect(source).not.toMatch(/admin@callum\.local/);
    expect(source).not.toMatch(/ChangeMeNow1!/);
    expect(source).not.toMatch(/ADMIN_EMAIL\s*\?\?/);
    expect(source).not.toMatch(/ADMIN_PASSWORD\s*\?\?/);
    expect(source).not.toMatch(/update:\s*\{\s*passwordHash/);
    expect(source).toMatch(/ensureAdminUser/);
  });
});
