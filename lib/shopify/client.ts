import "server-only";
import { headers } from "next/headers";

// Shopify releases a version each quarter and supports each for about a year.
const API_VERSION = "2026-10";

type StorefrontOptions = {
  variables?: Record<string, unknown>;
  /** Set for shared catalog data only. Omit for carts, which must stay fresh. */
  cache?: { revalidate: number; tags: string[] };
};

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing ${name} in .env.local.`);
  }
  return value;
}

export function getStoreDomain(): string {
  return requireEnv("VITE_SHOPIFY_STORE_DOMAIN")
    .replace(/^https?:\/\//, "")
    .replace(/\/+$/, "");
}

/** Shopify needs the buyer's IP on private-token requests for rate limits and bot protection. */
async function getBuyerIp(): Promise<string | undefined> {
  const requestHeaders = await headers();
  return (
    requestHeaders.get("x-forwarded-for")?.split(",")[0].trim() ||
    requestHeaders.get("x-real-ip") ||
    undefined
  );
}

export async function storefront<T>(
  query: string,
  { variables, cache }: StorefrontOptions = {},
): Promise<T> {
  const requestHeaders: Record<string, string> = {
    "Content-Type": "application/json",
  };

  // The private token is preferred for server requests; the public one also works.
  const privateToken = process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN?.trim();
  if (privateToken) {
    requestHeaders["Shopify-Storefront-Private-Token"] = privateToken;
    // Cached requests are shared between buyers, so they carry no buyer IP.
    const buyerIp = cache ? undefined : await getBuyerIp();
    if (buyerIp) requestHeaders["Shopify-Storefront-Buyer-IP"] = buyerIp;
  } else {
    requestHeaders["X-Shopify-Storefront-Access-Token"] = requireEnv(
      "VITE_SHOPIFY_STOREFRONT_PUBLIC_TOKEN",
    );
  }

  const response = await fetch(
    `https://${getStoreDomain()}/api/${API_VERSION}/graphql.json`,
    {
      method: "POST",
      headers: requestHeaders,
      body: JSON.stringify({ query, variables }),
      ...(cache ? { next: cache } : { cache: "no-store" as const }),
    },
  );

  if (!response.ok) {
    throw new Error(
      `Shopify request failed: ${response.status} ${response.statusText}`,
    );
  }

  const { data, errors } = (await response.json()) as {
    data?: T;
    errors?: { message: string }[];
  };

  if (errors?.length || !data) {
    throw new Error(
      `Shopify GraphQL error: ${errors?.map((e) => e.message).join("; ") ?? "no data returned"}`,
    );
  }

  return data;
}
