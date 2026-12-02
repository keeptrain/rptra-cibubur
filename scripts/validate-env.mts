import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd(), process.argv[2] !== "production");

try {
  await import("../src/lib/env.ts");
  console.log("✓ Environment variable valid.");
} catch (error) {
  console.error(`✗ ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
