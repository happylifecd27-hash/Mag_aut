import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseConfig } from "./config";

const SUPABASE_REQUEST_TIMEOUT_MS = 2_500;
const SUPABASE_RETRY_DELAY_MS = 30_000;
let supabaseUnavailableUntil = 0;
let supabaseOutageLogged = false;

async function fetchSupabase(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  if (Date.now() < supabaseUnavailableUntil) {
    throw new TypeError("Supabase is temporarily unavailable after a network failure.");
  }

  const controller = new AbortController();
  const signal = init?.signal
    ? AbortSignal.any([init.signal, controller.signal])
    : controller.signal;
  let timeoutId: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      controller.abort();
      reject(new TypeError("Supabase request timed out."));
    }, SUPABASE_REQUEST_TIMEOUT_MS);
  });

  try {
    const response = await Promise.race([
      fetch(input, { ...init, signal }),
      timeout,
    ]);
    supabaseUnavailableUntil = 0;
    supabaseOutageLogged = false;
    return response;
  } catch (error) {
    if (error instanceof TypeError || (error instanceof Error && error.name === "TimeoutError")) {
      supabaseUnavailableUntil = Date.now() + SUPABASE_RETRY_DELAY_MS;
      if (!supabaseOutageLogged) {
        console.info("Supabase is unreachable; local content will be used for 30 seconds.");
        supabaseOutageLogged = true;
      }
    }
    throw error;
  } finally {
    clearTimeout(timeoutId!);
  }
}

export async function createSupabaseServerClient() {
  const cookieStore = await cookies();
  const { url, key } = getSupabaseConfig();

  return createServerClient(url, key, {
    global: {
      fetch: fetchSupabase,
    },
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    },
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          cookieStore.set(name, value, options);
        });
      },
    },
  });
}
