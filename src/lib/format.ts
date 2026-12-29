import { EpicAuthError } from "@epicauth/sdk";

export function getErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof EpicAuthError || err instanceof Error) {
    return err.message || fallback;
  }
  return fallback;
}

export function formatTimestamp(ts: number | string | undefined): string {
  if (!ts) return "—";
  const value = Number(ts);
  if (Number.isNaN(value) || value <= 0) return "—";
  const ms = value < 1e12 ? value * 1000 : value;
  return new Date(ms).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function formatTimeLeft(seconds: number | undefined): string {
  if (!seconds || seconds <= 0) return "Expired";
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h left`;
  if (hours > 0) return `${hours}h ${mins}m left`;
  return `${mins}m left`;
}
