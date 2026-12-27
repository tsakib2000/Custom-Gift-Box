import { NextResponse } from "next/server";
import { endLogin, getOrigin } from "@/lib/shopify/customer";

// POST only, so a link or image on another site can't sign visitors out.
export async function POST(request: Request) {
  return NextResponse.redirect(await endLogin(getOrigin(request)), 303);
}
