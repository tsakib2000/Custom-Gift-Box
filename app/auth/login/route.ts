import { NextResponse } from "next/server";
import {
  getOrigin,
  isCustomerLoginConfigured,
  startLogin,
  toSafePath,
} from "@/lib/shopify/customer";

export async function GET(request: Request) {
  const origin = getOrigin(request);
  const next = toSafePath(new URL(request.url).searchParams.get("next"));

  const fail = (error: string) =>
    NextResponse.redirect(
      `${origin}/login?${new URLSearchParams({ error, next })}`,
    );

  if (!isCustomerLoginConfigured()) return fail("setup");
  // Shopify only returns visitors to https addresses, never to http://localhost.
  if (!origin.startsWith("https://")) return fail("https");

  try {
    return NextResponse.redirect(await startLogin(origin, next));
  } catch (error) {
    console.error("Could not start sign-in:", error);
    return fail("auth");
  }
}
