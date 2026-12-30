# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

A headless Shopify gift box shop. `README.md` is the reference for environment variables, the Shopify collections and metafields the code relies on, and customer account setup. Update it when any of those change.

## Commands

```bash
npm run dev        # http://localhost:3000
npm run build      # fetches products from Shopify, so it needs .env.local
npm run lint
npx tsc --noEmit   # type check on its own
```

There is no test suite. Lint has one known error, in `Components/ui/magic-card.tsx`.

Pushing to `main` deploys to production on Vercel.

## Architecture

There is no database: products, carts, customers and orders all live in Shopify.

**Shopify access is server-only.** `lib/shopify/{client,products,cart,customer}.ts` import `server-only`; client components may only use `display.ts` and `types.ts` from that folder. Pages fetch products in server components. Carts and the customer go from a Zustand store (`app/store.ts`), to a server action (`app/actions/`), to `lib/shopify/`.

- `storefront()` in `client.ts` makes every Storefront API call. Pass `cache` only for shared catalogue data (5 minutes); carts must stay uncached.
- The cart ID and customer tokens are kept in httpOnly cookies. Server actions read the cart ID from the cookie and must never accept one as an argument.
- `getCustomer()` may refresh tokens and set cookies, so call it only from server actions or route handlers, not while rendering.
- Customer sign-in is OAuth with PKCE through `app/auth/*`. Shopify requires https, so it can't be tested on `localhost`.

**Gift box wizard** (`app/(main)/custom-box/`, one route per step, UI in `Components/box-builder/`):

- `app/box-draft.ts` saves only IDs, quantities and text in localStorage. Prices, stock and sizes always come from the catalogue: the layout fetches it, and `BuilderProvider` combines the two with `resolveGiftBox()`. Read the result with `useBuilder()`.
- The draft is rehydrated after mount to avoid hydration mismatches, so check `hydrated` before treating it as empty.
- `lib/gift-box.ts` holds the rules and is shared by browser and server. `addGiftBoxAction` runs `getProblem()` again because browser checks can be bypassed. Step locking is separate, in `box-builder/steps.ts`; a change to what is required usually needs both.
- A gift box is not one Shopify product. `toCartLines()` makes separate lines for the box, gifts and card that share a `Gift box` attribute code, and the cart drawer groups them by it. Lines are sent in reverse because Shopify lists the newest first.

**Messages:** show errors and warnings with `notifyError` / `notifyWarning` from `lib/notify.ts`, not HeroUI's default toast queue, which animates the whole page and backs up on quick clicks. Cart store methods already show their own messages and resolve to `false` on failure.

## Styling

- Tailwind 4 is configured in `app/globals.css`. `tailwind.config.ts` is not loaded, so changes there do nothing.
- Fonts are `font-sans` (Figtree) for body text and `font-serif` (Marcellus) for headings.
- Reuse `outlineButton`, `solidButton` and `field` from `Components/box-builder/styles.ts`. UI text is in sentence case.
- The component folder is `Components/`, with a capital C. Match the case in imports: Windows ignores it, but the Vercel build doesn't.
- `next/image` only loads remote images from hosts listed in `next.config.ts`.
