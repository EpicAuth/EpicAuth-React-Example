"use client";

import { useState, type FormEvent } from "react";
import { QRCodeSVG } from "qrcode.react";
import { useAuth } from "@/context/AuthContext";
import { getErrorMessage } from "@/lib/format";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

type Mode = "idle" | "enable" | "disable";

function isSessionExpiredError(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes("session is not validated") ||
    lower.includes("session not found") ||
    lower.includes("not initialized")
  );
}

export function TwoFactorCard() {
  const { epicauth, enable2FA, disable2FA, logout } = useAuth();

  const [mode, setMode] = useState<Mode>("idle");
  const [qrUri, setQrUri] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  const hasLiveSession = Boolean(epicauth?.initialized && epicauth.userData);

  function reset() {
    setMode("idle");
    setQrUri(null);
    setSecret(null);
    setCode("");
    setError(null);
    setSessionExpired(false);
    setCopied(false);
  }

  async function startEnable() {
    setError(null);
    setSessionExpired(false);
    setSuccess(null);

    if (!hasLiveSession) {
      setSessionExpired(true);
      return;
    }

    setLoading(true);
    try {
      const result = await enable2FA();
      if (result && typeof result === "object" && "QRCode" in result) {
        setQrUri(result.QRCode);
        setSecret(result.secret_code);
        setCode("");
        setMode("enable");
      } else {
        setError("Unable to start two-factor setup. Please try again.");
      }
    } catch (err) {
      const msg = getErrorMessage(err, "Failed to start two-factor setup.");
      if (isSessionExpiredError(msg)) {
        setSessionExpired(true);
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  }

  function startDisable() {
    setError(null);
    setSessionExpired(false);
    setSuccess(null);

    if (!hasLiveSession) {
      setSessionExpired(true);
      return;
    }

    setCode("");
    setMode("disable");
  }

  async function onVerify(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSessionExpired(false);
    setSuccess(null);

    if (code.length !== 6) {
      setError("Please enter a valid 6-digit authentication code.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "enable") {
        await enable2FA(code);
        reset();
        setSuccess("Two-factor authentication has been enabled.");
      } else if (mode === "disable") {
        await disable2FA(code);
        reset();
        setSuccess("Two-factor authentication has been disabled.");
      }
    } catch (err) {
      const msg = getErrorMessage(err, "Verification failed. Check your code.");
      if (isSessionExpiredError(msg)) {
        reset();
        setSessionExpired(true);
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  }

  async function copySecret() {
    if (!secret) return;
    try {
      await navigator.clipboard.writeText(secret);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard unavailable
    }
  }

  return (
    <Card className="[--card-spacing:--spacing(6)]">
      <CardHeader className="border-b">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <CardTitle className="text-base font-semibold">
              Two-factor authentication
            </CardTitle>
            <CardDescription>
              Protect your account with a 6-digit code from an authenticator app.
            </CardDescription>
          </div>

          {mode === "idle" && (
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() => void startEnable()}
                disabled={loading}
              >
                {loading ? "Preparing..." : "Enable 2FA"}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={startDisable}
                disabled={loading}
              >
                Disable 2FA
              </Button>
            </div>
          )}
        </div>
      </CardHeader>

      {(error || sessionExpired || success || mode !== "idle") && (
        <CardContent className="space-y-5">
          {sessionExpired && (
            <Alert>
              <AlertTitle>Re-authentication required</AlertTitle>
              <AlertDescription className="mt-1 flex flex-wrap items-center justify-between gap-3">
                <span>
                  Please sign in again to manage two-factor authentication.
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => void logout()}
                >
                  Sign in again
                </Button>
              </AlertDescription>
            </Alert>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertTitle>Unable to update 2FA</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert>
              <AlertTitle>Security updated</AlertTitle>
              <AlertDescription>{success}</AlertDescription>
            </Alert>
          )}

          {mode === "enable" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-[auto_1fr] sm:items-center">
                {qrUri && (
                  <div className="flex justify-center sm:justify-start">
                    <div className="rounded-lg bg-white p-3">
                      <QRCodeSVG value={qrUri} size={148} level="M" />
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-foreground">
                      1. Scan the QR code
                    </p>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Scan with Google Authenticator, Authy, or 1Password, or
                      enter the setup key manually.
                    </p>
                  </div>

                  {secret && (
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">
                        Manual setup key
                      </Label>
                      <div className="flex items-center gap-2">
                        <code className="flex-1 truncate rounded-md border bg-background px-3 py-2 font-mono text-xs text-foreground">
                          {secret}
                        </code>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => void copySecret()}
                          className="h-8 shrink-0"
                        >
                          {copied ? "Copied" : "Copy"}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <Separator />

              <form onSubmit={onVerify} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="enable-2fa-code">
                    2. Enter the 6-digit verification code
                  </Label>
                  <Input
                    id="enable-2fa-code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    required
                    value={code}
                    onChange={(e) =>
                      setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="000000"
                    className="h-10 max-w-xs font-mono tracking-[0.25em]"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="submit"
                    size="sm"
                    disabled={loading || code.length !== 6}
                  >
                    {loading ? "Verifying..." : "Verify & enable"}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={reset}
                    disabled={loading}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </div>
          )}

          {mode === "disable" && (
            <form onSubmit={onVerify} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="disable-2fa-code">
                  Current 6-digit authentication code
                </Label>
                <Input
                  id="disable-2fa-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  value={code}
                  onChange={(e) =>
                    setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  placeholder="000000"
                  className="h-10 max-w-xs font-mono tracking-[0.25em]"
                />
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="submit"
                  variant="destructive"
                  size="sm"
                  disabled={loading || code.length !== 6}
                >
                  {loading ? "Disabling..." : "Disable 2FA"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={reset}
                  disabled={loading}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      )}
    </Card>
  );
}
