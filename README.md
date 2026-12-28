# Box & tale: custom gift box shop

An online shop where customers build their own gift box: they choose a box, fill
it with gifts, add a greeting card and check out.

The website is built with Next.js. Shopify runs the shop behind it (products,
prices, cart, checkout, customer accounts and orders), so there is no separate
database.

## What it does

- **Build a Box** (`/custom-box`): a four-step wizard.
  1. Choose a box and personalise it with up to 30 characters in one of five fonts.
  2. Choose gifts. Each gift takes up space, and a box can't be overfilled.
     At least one gift is needed.
  3. Choose a card and write a message.
  4. Review everything and add it to the cart as one gift box.

  Each step stays locked until the one before it has something chosen. Clicking a
  locked step says what is missing. If the gifts would fit in a smaller box, the card
  and review steps suggest one.
- **Gifts** (`/gifts`): gifts sold on their own.
- **Corporate Gifts** (`/corporateGifts`): the products in the `corporate-gifts`
  collection, at their normal prices.
- **How It Works** (`/how-it-works`): the four steps and common questions.
- **Homepage**: visitors can type a name and see it on a box before they start.
- **Cart**: a Shopify cart that links to Shopify's checkout.
- **Messages**: errors and warnings appear as toasts (`lib/notify.ts`).
- **Accounts** (`/login`, `/register`): customers sign in on Shopify's page with a
  code sent by email. There are no passwords, and a new customer's account is
  created the first time they sign in.

### Not built yet

- The Premade, Blog and About Us pages. Their links are hidden until the pages exist.
- Photo uploads on gifts and cards.
- Real delivery text: the site makes no delivery promises until the real terms are known.

## Tech stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, HeroUI, Zustand,
and Shopify's Storefront and Customer Account APIs.

## Run it locally

You need Node.js 20.9 or newer and a Shopify store with the **Headless** sales
channel.

1. Install the packages:

   ```bash
   npm install
   ```

2. Create `.env.local` in the project folder:

   ```bash
   VITE_SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
   VITE_SHOPIFY_STOREFRONT_PUBLIC_TOKEN=your-public-token
   SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID=your-client-id
   ```

3. Start the site and open <http://localhost:3000>:

   ```bash
   npm run dev
   ```

### Environment variables

| Name | Required | Where to find it in Shopify admin |
| --- | --- | --- |
| `VITE_SHOPIFY_STORE_DOMAIN` | Yes | Your `.myshopify.com` address |
| `VITE_SHOPIFY_STOREFRONT_PUBLIC_TOKEN` | Yes* | Headless > your storefront > Storefront API |
| `SHOPIFY_STOREFRONT_PRIVATE_TOKEN` | No | Same page. Used instead of the public token when set. Keep it secret. |
| `SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID` | For sign-in | Headless > your storefront > Customer Account API |

\* Not needed when the private token is set.

`.env.local` is ignored by git. Never commit it.

### Other commands

| Command | What it does |
| --- | --- |
| `npm run build` | Production build. It reads products from Shopify, so it needs the variables above. |
| `npm run start` | Runs the production build |
| `npm run lint` | Checks the code with ESLint |

## Shopify setup

Products and collections must be published to the **Headless** sales channel.

### Collections

| Handle | Used for |
| --- | --- |
| `custom-boxes` | Step 1 of the wizard |
| `gifts` | Step 2 of the wizard, the Gifts page and the home page |
| `greeting-cards` | Step 3 of the wizard |
| `corporate-gifts` | The Corporate Gifts page |

### Product fields

| Field | On | Meaning |
| --- | --- | --- |
| `custom.box_capacity` (integer) | Boxes | How many spaces the box has. No value means no limit. |
| `custom.gift_size` (integer) | Gifts | How many spaces the gift takes. No value counts as 1. |

Both need Storefront API access turned on.

- **Box size:** the wizard groups boxes by product type: `Small`, `Medium` or `Large`.
- **Box photos:** the first is the product photo. The second should show the blank
  lid, because the name preview is drawn on it.

Changes in Shopify can take about 5 minutes to appear on the site.

### Customer accounts

In Headless > your storefront > Customer Account API, use the **Public (web app)**
client type and fill in Application setup:

| Setting | Value |
| --- | --- |
| Callback URI | `https://your-site.com/auth/callback` |
| JavaScript origin | `https://your-site.com` |
| Logout URI | `https://your-site.com/` (with the final slash) |

Shopify only accepts `https` addresses, so **sign-in doesn't work on
`localhost`**. To test it locally, use an HTTPS tunnel such as ngrok, add the
tunnel's address to the settings above, and add its host to
[`allowedDevOrigins`](https://nextjs.org/docs/app/api-reference/config/next-config-js/allowedDevOrigins)
in `next.config.ts`.

## Deploy

The site deploys to Vercel from the `main` branch. Add the environment variables
in the Vercel project settings first, or the build fails.

## Project structure

```text
app/
  (main)/          Shop pages, including the custom-box wizard
  (auth)/          Login and register pages
  auth/            Sign-in, callback and sign-out routes
  actions/         Server actions for the cart and the customer
  store.ts         Cart and customer state in the browser
  box-draft.ts     The unfinished gift box, saved in the browser
Components/
  box-builder/     The wizard's steps
lib/
  shopify/         All calls to Shopify (server only, except display and types)
  gift-box.ts      Gift box rules: space, prices and checks
```
