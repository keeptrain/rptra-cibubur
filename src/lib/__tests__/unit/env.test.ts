import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

const VALID_ENV: Record<string, string> = {
  NODE_ENV: "test",
  NEXT_PUBLIC_SITE_URL: "https://example.com",
  NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "publishable-key",
  SUPABASE_SERVICE_ROLE_KEY: "service-role-key",
  TURNSTILE_SECRET: "turnstile-secret",
  TURNSTILE_HOSTNAMES: "localhost, example.com",
};

const originalEnv: Record<string, string | undefined> = { ...process.env };

/** Import ulang `@/lib/env` supaya validasi berjalan dari awal. */
async function loadEnv() {
  vi.resetModules();
  return await import("@/lib/env");
}

function listSourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      return entry.name === "__tests__" ? [] : listSourceFiles(fullPath);
    }
    return /\.(ts|tsx)$/.test(entry.name) && !/\.test\.(ts|tsx)$/.test(entry.name)
      ? [fullPath]
      : [];
  });
}

afterEach(() => {
  for (const key of Object.keys(process.env)) {
    if (!(key in originalEnv)) delete process.env[key];
  }
  Object.assign(process.env, originalEnv);
});

describe("env", () => {
  it("mengembalikan ENV hasil validasi ketika semua variabel tersedia", async () => {
    Object.assign(process.env, VALID_ENV);

    const { ENV } = await loadEnv();

    expect(ENV.nodeEnv).toBe("test");
    expect(ENV.siteUrl).toBe("https://example.com");
    expect(ENV.supabaseUrl).toBe("https://example.supabase.co");
    expect(ENV.supabasePublishableKey).toBe("publishable-key");
    expect(ENV.supabaseServiceRoleKey).toBe("service-role-key");
    expect(ENV.turnstileSecret).toBe("turnstile-secret");
    expect(ENV.turnstileHostnames).toEqual(["localhost", "example.com"]);
    expect(ENV.isProduction).toBe(false);
    expect(ENV.isTest).toBe(true);
    expect(ENV.isVercel).toBe(false);
  });

  it("memakai siteUrl default ketika NEXT_PUBLIC_SITE_URL tidak diisi", async () => {
    Object.assign(process.env, VALID_ENV);
    delete process.env.NEXT_PUBLIC_SITE_URL;

    const { ENV } = await loadEnv();

    expect(ENV.siteUrl).toBe("https://rptra-cibubur.vercel.app");
  });

  it("gagal dengan pesan berisi nama variabel ketika ada yang wajib tidak diisi", async () => {
    Object.assign(process.env, VALID_ENV);
    delete process.env.TURNSTILE_SECRET;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;

    await expect(loadEnv()).rejects.toThrow(/TURNSTILE_SECRET/);
    await expect(loadEnv()).rejects.toThrow(/SUPABASE_SERVICE_ROLE_KEY/);
  });

  it("gagal ketika NEXT_PUBLIC_SUPABASE_URL bukan URL", async () => {
    Object.assign(process.env, VALID_ENV);
    process.env.NEXT_PUBLIC_SUPABASE_URL = "bukan-url";

    await expect(loadEnv()).rejects.toThrow(/NEXT_PUBLIC_SUPABASE_URL/);
  });

  it("gagal ketika TURNSTILE_HOSTNAMES tidak berisi hostname", async () => {
    Object.assign(process.env, VALID_ENV);
    process.env.TURNSTILE_HOSTNAMES = " , ";

    await expect(loadEnv()).rejects.toThrow(/TURNSTILE_HOSTNAMES/);
  });

  it("hanya src/lib/env.ts yang boleh membaca process.env", () => {
    const offenders = listSourceFiles(path.join(process.cwd(), "src"))
      .filter((file) => !file.endsWith(path.join("lib", "env.ts")))
      .filter((file) => readFileSync(file, "utf8").includes("process.env"));

    expect(offenders).toEqual([]);
  });
});
