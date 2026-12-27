import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { getStoreDomain } from "./client";
import type { Customer } from "./types";

// Customers sign in on Shopify's own page (OAuth with PKCE). There are no
// passwords here: Shopify emails a code, and creates the account on first use.

const LOGIN_COOKIE = "shopify-login";
const ACCESS_COOKIE = "shopify-customer-access";
const REFRESH_COOKIE = "shopify-customer-refresh";
const ID_COOKIE = "shopify-customer-id";

const TEN_MINUTES = 60 * 10;
const THIRTY_DAYS = 60 * 60 * 24 * 30;

// Shopify rejects requests without a user agent.
const USER_AGENT = "Storefront/1.0";

// The tokens give access to the customer's data, so scripts can't read them.
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
} as const;

interface Endpoints {
  authorization_endpoint: string;
  token_endpoint: string;
  end_session_endpoint: string;
  graphql_api: string;
}

interface Tokens {
  access_token: string;
  expires_in: number;
  refresh_token?: string;
  /** Only sent when signing in, not when refreshing. */
  id_token?: string;
}

interface PendingLogin {
  state: string;
  nonce: string;
  verifier: string;
  next: string;
}

/** A failed token request. `rejected` means Shopify refused it, so retrying won't help. */
class TokenError extends Error {
  constructor(readonly status: number) {
    super(`Shopify token request failed: ${status}`);
  }
  get rejected() {
    return this.status === 400 || this.status === 401;
  }
}

function getClientId(): string | undefined {
  return process.env.SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID?.trim() || undefined;
}

export function isCustomerLoginConfigured(): boolean {
  return getClientId() !== undefined;
}

async function getEndpoints(): Promise<Endpoints> {
  const [auth, api] = await Promise.all(
    ["openid-configuration", "customer-account-api"].map(async (name) => {
      const response = await fetch(
        `https://${getStoreDomain()}/.well-known/${name}`,
        { headers: { "User-Agent": USER_AGENT }, next: { revalidate: 86400 } },
      );
      if (!response.ok) {
        throw new Error(`Shopify sign-in discovery failed: ${response.status}`);
      }
      return response.json();
    }),
  );
  return { ...auth, ...api };
}

const randomToken = () => randomBytes(32).toString("base64url");

/** The site's public address, also behind Vercel or an HTTPS tunnel. */
export function getOrigin(request: Request): string {
  const url = new URL(request.url);
  const host =
    request.headers.get("x-forwarded-host") ??
    request.headers.get("host") ??
    url.host;
  const protocol =
    request.headers.get("x-forwarded-proto")?.split(",")[0].trim() ??
    url.protocol.replace(":", "");
  return `${protocol}://${host}`;
}

/** Keeps redirects on this site: anything pointing elsewhere becomes the home page. */
export function toSafePath(path: string | null | undefined): string {
  const base = "https://site.invalid";
  try {
    const url = new URL(path || "/", base);
    // "/.//evil.com" stays on this origin but its path would leave the site.
    if (url.origin !== base || url.pathname.startsWith("//")) return "/";
    return `${url.pathname}${url.search}`;
  } catch {
    return "/";
  }
}

const callbackUrl = (origin: string) => `${origin}/auth/callback`;

/** Remembers this sign-in attempt and returns the Shopify page to send the visitor to. */
export async function startLogin(origin: string, next: string): Promise<URL> {
  const clientId = getClientId();
  if (!clientId) throw new Error("Customer accounts are not configured");
  const { authorization_endpoint } = await getEndpoints();

  const login: PendingLogin = {
    state: randomToken(),
    nonce: randomToken(),
    verifier: randomToken(),
    next,
  };
  (await cookies()).set(LOGIN_COOKIE, JSON.stringify(login), {
    ...cookieOptions,
    maxAge: TEN_MINUTES,
  });

  const url = new URL(authorization_endpoint);
  url.search = new URLSearchParams({
    client_id: clientId,
    scope: "openid email customer-account-api:full",
    response_type: "code",
    redirect_uri: callbackUrl(origin),
    state: login.state,
    nonce: login.nonce,
    code_challenge: createHash("sha256").update(login.verifier).digest("base64url"),
    code_challenge_method: "S256",
  }).toString();
  return url;
}

async function requestTokens(
  origin: string | null,
  params: Record<string, string>,
): Promise<Tokens> {
  const { token_endpoint } = await getEndpoints();
  const response = await fetch(token_endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": USER_AGENT,
      ...(origin ? { Origin: origin } : {}),
    },
    body: new URLSearchParams({ client_id: getClientId() ?? "", ...params }),
    cache: "no-store",
  });
  if (!response.ok) throw new TokenError(response.status);
  return response.json();
}

async function saveTokens(tokens: Tokens) {
  const store = await cookies();
  store.set(ACCESS_COOKIE, tokens.access_token, {
    ...cookieOptions,
    // Drop it a minute early so it never expires halfway through a request.
    maxAge: Math.max(tokens.expires_in - 60, 0),
  });
  if (tokens.refresh_token) {
    store.set(REFRESH_COOKIE, tokens.refresh_token, {
      ...cookieOptions,
      maxAge: THIRTY_DAYS,
    });
  }
  if (tokens.id_token) {
    store.set(ID_COOKIE, tokens.id_token, { ...cookieOptions, maxAge: THIRTY_DAYS });
  }
}

async function clearTokens() {
  const store = await cookies();
  for (const name of [ACCESS_COOKIE, REFRESH_COOKIE, ID_COOKIE]) store.delete(name);
}

function readNonce(idToken: string): unknown {
  // No signature check needed: the token came straight from Shopify over HTTPS.
  const payload = Buffer.from(idToken.split(".")[1] ?? "", "base64url").toString();
  return JSON.parse(payload).nonce;
}

/** Finishes signing in and returns the page the visitor came from. */
export async function finishLogin(
  origin: string,
  code: string | null,
  state: string | null,
): Promise<string> {
  const store = await cookies();
  const saved = store.get(LOGIN_COOKIE)?.value;
  store.delete(LOGIN_COOKIE);
  if (!saved || !code || !state) throw new Error("Sign-in expired or incomplete");

  const login = JSON.parse(saved) as PendingLogin;
  if (login.state !== state) throw new Error("Sign-in state does not match");

  const tokens = await requestTokens(origin, {
    grant_type: "authorization_code",
    redirect_uri: callbackUrl(origin),
    code,
    code_verifier: login.verifier,
  });
  if (!tokens.id_token || readNonce(tokens.id_token) !== login.nonce) {
    throw new Error("Sign-in nonce does not match");
  }

  await saveTokens(tokens);
  return toSafePath(login.next);
}

/** Signs out here and returns the Shopify page that ends the session there too. */
export async function endLogin(origin: string): Promise<URL> {
  const home = new URL("/", origin);
  const idToken = (await cookies()).get(ID_COOKIE)?.value;
  await clearTokens();
  if (!idToken) return home;

  try {
    const { end_session_endpoint } = await getEndpoints();
    const url = new URL(end_session_endpoint);
    url.searchParams.set("id_token_hint", idToken);
    url.searchParams.set("post_logout_redirect_uri", home.href);
    return url;
  } catch (error) {
    console.error("Could not reach Shopify to sign out:", error);
    return home;
  }
}

/** Only call from server actions or route handlers, because it can set cookies. */
async function getAccessToken(): Promise<string | null> {
  const store = await cookies();
  const accessToken = store.get(ACCESS_COOKIE)?.value;
  if (accessToken) return accessToken;

  const refreshToken = store.get(REFRESH_COOKIE)?.value;
  if (!refreshToken || !isCustomerLoginConfigured()) return null;

  try {
    const tokens = await requestTokens(null, {
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    });
    await saveTokens(tokens);
    return tokens.access_token;
  } catch (error) {
    if (!(error instanceof TokenError && error.rejected)) throw error;
    await clearTokens();
    return null;
  }
}

interface CustomerQuery {
  data?: {
    customer: {
      firstName: string | null;
      lastName: string | null;
      emailAddress: { emailAddress: string } | null;
    } | null;
  };
  errors?: { message: string }[];
}

/** The signed-in customer, or null. */
export async function getCustomer(): Promise<Customer | null> {
  const accessToken = await getAccessToken();
  if (!accessToken) return null;

  const { graphql_api } = await getEndpoints();
  const response = await fetch(graphql_api, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "User-Agent": USER_AGENT,
      Authorization: accessToken,
    },
    body: JSON.stringify({
      query: `query Customer {
        customer { firstName lastName emailAddress { emailAddress } }
      }`,
    }),
    cache: "no-store",
  });

  // The session was ended elsewhere, for example on Shopify's account page.
  if (response.status === 401) {
    await clearTokens();
    return null;
  }
  if (!response.ok) throw new Error(`Shopify customer request failed: ${response.status}`);

  const { data, errors } = (await response.json()) as CustomerQuery;
  if (!data?.customer) {
    throw new Error(
      `Shopify customer error: ${errors?.map((e) => e.message).join("; ") ?? "no data returned"}`,
    );
  }

  const { firstName, lastName, emailAddress } = data.customer;
  const email = emailAddress?.emailAddress ?? "";
  return {
    name: [firstName, lastName].filter(Boolean).join(" ") || email || "My account",
    email,
    // Shopify's hosted account page, next to its API: orders, addresses, profile.
    accountUrl: graphql_api.replace(/\/customer\/api\/.*$/, ""),
  };
}
