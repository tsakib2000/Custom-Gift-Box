import { NextResponse } from "next/server";
import { finishLogin, getOrigin } from "@/lib/shopify/customer";

export async function GET(request: Request) {
  const origin = getOrigin(request);
  const { searchParams } = new URL(request.url);

  try {
    const next = await finishLogin(
      origin,
      searchParams.get("code"),
      searchParams.get("state"),
    );
    return NextResponse.redirect(`${origin}${next}`);
  } catch (error) {
    console.error("Could not finish sign-in:", error);
    return NextResponse.redirect(`${origin}/login?error=auth`);
  }
}
