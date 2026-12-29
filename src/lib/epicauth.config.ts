import EpicAuth from "@epicauth/sdk";

export const EpicAuthApp = new EpicAuth({
  name: process.env.NEXT_PUBLIC_EPICAUTH_NAME ?? "YOUR_APP_NAME",
  ownerid: process.env.NEXT_PUBLIC_EPICAUTH_OWNER_ID ?? "YOUR_OWNER_ID",
  version: process.env.NEXT_PUBLIC_EPICAUTH_VERSION ?? "1.0",
  ...(process.env.NEXT_PUBLIC_EPICAUTH_URL
    ? { url: process.env.NEXT_PUBLIC_EPICAUTH_URL }
    : {}),
});
