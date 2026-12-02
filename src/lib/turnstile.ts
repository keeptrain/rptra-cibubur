"use server";

import { headers } from "next/headers";
import { ENV } from "@/lib/env";

export async function getTurnstileFormData(
  formData: FormData,
): Promise<{ token: string | null; ip: string | null }> {
  const token = formData.get("cf-turnstile-response") as string | null;
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
  return { token, ip };
}

export async function verifyTurnstile({
  token,
  expectedAction,
  remoteIp,
}: {
  token: string | null | undefined;
  expectedAction: string;
  remoteIp?: string | null;
}): Promise<{ success: boolean; error?: string }> {
  const secret = ENV.turnstileSecret;
  const hostnames = ENV.turnstileHostnames;

  if (!token || token.length === 0 || token.length > 2048) {
    return { success: false, error: "Missing token" };
  }

  let result: {
    success: boolean;
    action?: string;
    hostname?: string;
    "error-codes"?: string[];
  };
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      signal: AbortSignal.timeout(10_000),
      body: new URLSearchParams({
        secret,
        response: token,
        ...(remoteIp ? { remoteip: remoteIp } : {}),
      }),
    });
    if (!res.ok) throw new Error(`siteverify ${res.status}`);
    result = await res.json();
  } catch {
    return { success: false, error: "Verification failed" };
  }

  if (
    !result.success ||
    result.action !== expectedAction ||
    !result.hostname ||
    !hostnames.includes(result.hostname)
  ) {
    return {
      success: false,
      error: `Invalid token: ${result["error-codes"]?.join(",")}`,
    };
  }

  return { success: true };
}
