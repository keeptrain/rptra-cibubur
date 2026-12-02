import * as v from "valibot";

/**
 * Aturan main:
 * - File lain hanya boleh mengimpor `ENV` dari sini, tidak boleh membaca `process.env` langsung.
 * - Seluruh schema divalidasi Valibot saat module ini pertama kali di-import,
 *   sehingga `next dev` / `next build` gagal cepat dengan pesan yang jelas.
 * - Variabel `NEXT_PUBLIC_*` dibaca dengan akses literal (`process.env.NEXT_PUBLIC_X`)
 *   supaya Next.js bisa meng-inject nilainya ke bundle client saat build.
 */

const DEFAULT_SITE_URL = "https://rptra-cibubur.vercel.app";

const splitHostnames = (value: string) =>
  value
    .split(",")
    .map((hostname) => hostname.trim())
    .filter(Boolean);

/** Hanya `NODE_ENV` dan `NEXT_PUBLIC_*` yang aman dibaca di browser. */
const clientSchema = v.object({
  NODE_ENV: v.optional(v.picklist(["development", "test", "production"]), "development"),
  NEXT_PUBLIC_SITE_URL: v.optional(
    v.pipe(
      v.string("NEXT_PUBLIC_SITE_URL harus berupa teks."),
      v.url("NEXT_PUBLIC_SITE_URL harus berupa URL yang valid."),
    ),
    DEFAULT_SITE_URL,
  ),
  NEXT_PUBLIC_VERCEL_ENV: v.optional(
    v.picklist(["production", "preview", "development"], "NEXT_PUBLIC_VERCEL_ENV tidak dikenal."),
  ),
  NEXT_PUBLIC_SUPABASE_URL: v.pipe(
    v.string("NEXT_PUBLIC_SUPABASE_URL wajib diisi."),
    v.url("NEXT_PUBLIC_SUPABASE_URL harus berupa URL yang valid."),
  ),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: v.pipe(
    v.string("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY wajib diisi."),
    v.minLength(1, "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY wajib diisi."),
  ),
});

/** Variabel rahasia: hanya dibaca di Node.js runtime (server action, route, SSR). */
const serverSchema = v.object({
  VERCEL: v.optional(v.string("VERCEL harus berupa teks.")),
  SUPABASE_SERVICE_ROLE_KEY: v.pipe(
    v.string("SUPABASE_SERVICE_ROLE_KEY wajib diisi."),
    v.minLength(1, "SUPABASE_SERVICE_ROLE_KEY wajib diisi."),
  ),
  TURNSTILE_SECRET: v.pipe(
    v.string("TURNSTILE_SECRET wajib diisi."),
    v.minLength(1, "TURNSTILE_SECRET wajib diisi."),
  ),
  TURNSTILE_HOSTNAMES: v.pipe(
    v.string("TURNSTILE_HOSTNAMES wajib diisi."),
    v.check(
      (value) => splitHostnames(value).length > 0,
      "TURNSTILE_HOSTNAMES harus berisi minimal satu hostname, pisahkan dengan koma.",
    ),
    v.transform(splitHostnames),
  ),
});

type ClientEnv = v.InferOutput<typeof clientSchema>;
type ServerEnv = v.InferOutput<typeof serverSchema>;

const isBrowser = typeof window !== "undefined";
/**
 * Env server hanya divalidasi di Node.js runtime.
 * Di browser tidak ada `process.env` untuk varian non-public, sedangkan di edge
 * runtime (middleware) variabel server tidak selalu tersedia.
 */
const isNodeRuntime = !isBrowser && process.env.NEXT_RUNTIME !== "edge";

function invalidEnvError(issues: ReadonlyArray<v.BaseIssue<unknown>>): Error {
  const details = issues.map((issue) => {
    const path = issue.path?.map((item) => String(item.key)).join(".");
    return `  - ${path ?? "(root)"}: ${issue.message}`;
  });
  return new Error(`Environment variable tidak valid:\n${details.join("\n")}`);
}

const clientResult = v.safeParse(clientSchema, {
  NODE_ENV: process.env.NODE_ENV,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_VERCEL_ENV: process.env.NEXT_PUBLIC_VERCEL_ENV,
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
});
// Akses sebagai object (dinamis) supaya tidak pernah ter-inline ke bundle client.
const serverResult = isNodeRuntime ? v.safeParse(serverSchema, process.env) : undefined;

if (!clientResult.success || (serverResult !== undefined && !serverResult.success)) {
  throw invalidEnvError([
    ...(clientResult.success ? [] : clientResult.issues),
    ...(serverResult !== undefined && !serverResult.success ? serverResult.issues : []),
  ]);
}

const client: ClientEnv = clientResult.output;
// Di browser / edge runtime nilai server tidak tersedia (tidak divalidasi di sana).
const server: ServerEnv = serverResult?.success ? serverResult.output : ({} as ServerEnv);

export const ENV = Object.freeze({
  nodeEnv: client.NODE_ENV,
  siteUrl: client.NEXT_PUBLIC_SITE_URL,
  supabaseUrl: client.NEXT_PUBLIC_SUPABASE_URL,
  supabasePublishableKey: client.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  supabaseServiceRoleKey: server.SUPABASE_SERVICE_ROLE_KEY,
  turnstileSecret: server.TURNSTILE_SECRET,
  turnstileHostnames: server.TURNSTILE_HOSTNAMES,
  isProduction: client.NODE_ENV === "production",
  isDevelopment: client.NODE_ENV === "development",
  isTest: client.NODE_ENV === "test",
  isPreview: client.NEXT_PUBLIC_VERCEL_ENV === "preview",
  isVercel: server.VERCEL !== undefined,
});

export type Env = typeof ENV;
