# EpicAuth React Example

Client-side Next.js (App Router, `output: "export"`) authentication example using `@epicauth/sdk`, `js-cookie`, Tailwind CSS, and shadcn/ui.

## Setup

1. Install dependencies:

```bash
bun install
```

2. Configure your EpicAuth credentials in `src/lib/epicauth.config.ts` (paste directly from the EpicAuth dashboard) or in `.env.local`:

```ts
export const EpicAuthApp = new EpicAuth({
  name: "YOUR_APP_NAME",
  ownerid: "YOUR_OWNER_ID",
  version: "1.0",
});
```

3. Start the dev server:

```bash
bun run dev
```

4. Build the static export (`./out`):

```bash
bun run build
```

## Structure

```text
src/
├── app/
│   ├── layout.tsx          # Root layout (dark default + AuthProvider)
│   ├── page.tsx            # Protected account dashboard
│   └── login/page.tsx      # Auth page
├── components/
│   ├── auth/
│   │   ├── AuthForm.tsx    # Login / Register / License tabs
│   │   └── TwoFactorCard.tsx # 2FA enable/disable with local QR SVG
│   └── ui/                 # shadcn/ui primitives
├── context/
│   └── AuthContext.tsx     # EpicAuth singleton, session restore & actions
└── lib/
    ├── auth-cookies.ts     # Cookie + sessionStorage session helpers
    ├── epicauth.config.ts  # Environment configuration
    └── format.ts           # Date, duration, and error formatters
```

## Copyright License

EpicAuth is licensed under Elastic License 2.0

You may not provide the software to third parties as a hosted or managed service, where the service provides users with access to any substantial set of the features or functionality of the software.

You may not move, change, disable, or circumvent the license key functionality in the software, and you may not remove or obscure any functionality in the software that is protected by the license key.

You may not alter, remove, or obscure any licensing, copyright, or other notices of the licensor in the software. Any use of the licensor's trademarks is subject to applicable law.

Thank you for your compliance, we work hard on the development of EpicAuth and do not appreciate our copyright being infringed.
