"use client";

import { useState, type FormEvent } from "react";
import type { EpicAuthUserData } from "@epicauth/sdk";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type AuthTab = "login" | "register" | "license";

interface AuthFormProps {
  onSuccess?: (user: EpicAuthUserData) => void;
}

export function AuthForm({ onSuccess }: AuthFormProps) {
  const { epicauth, initError, login } = useAuth();

  const [tab, setTab] = useState<AuthTab>("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [licenseKey, setLicenseKey] = useState("");
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isReady = Boolean(epicauth?.initialized) && !initError;

  function onTabChange(value: unknown) {
    if (value === "login" || value === "register" || value === "license") {
      setTab(value);
      setError(null);
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!epicauth) {
      setError("Service is not ready yet. Please reload and try again.");
      return;
    }

    setSubmitting(true);
    try {
      let userData: Readonly<EpicAuthUserData>;

      if (tab === "login") {
        if (!username.trim() || !password) {
          setError("Please enter both your username and password.");
          return;
        }
        userData = await epicauth.login({
          username: username.trim(),
          password,
          code: twoFactorCode.trim() || undefined,
        });
      } else if (tab === "register") {
        if (!username.trim() || !password || !licenseKey.trim()) {
          setError("Username, password, and license key are required.");
          return;
        }
        userData = await epicauth.register({
          username: username.trim(),
          password,
          license: licenseKey.trim(),
        });
      } else {
        if (!licenseKey.trim()) {
          setError("Please enter a valid license key.");
          return;
        }
        userData = await epicauth.license({
          license: licenseKey.trim(),
          code: twoFactorCode.trim() || undefined,
        });
      }

      login(userData);
      onSuccess?.(userData);
    } catch (err) {
      setError(
        getErrorMessage(err, "Authentication failed. Please check your details.")
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="w-full [--card-spacing:--spacing(6)]">
      <CardHeader className="space-y-1.5 border-b">
        <CardTitle className="text-lg font-semibold tracking-tight">
          Welcome
        </CardTitle>
        <CardDescription className="text-sm">
          Sign in to your account, register, or continue with a license key.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        {initError && (
          <Alert variant="destructive">
            <AlertTitle>Connection unavailable</AlertTitle>
            <AlertDescription>
              Unable to reach the authentication service. Please try again later.
            </AlertDescription>
          </Alert>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertTitle>Authentication failed</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Tabs value={tab} onValueChange={onTabChange} className="w-full">
          <TabsList className="grid h-10 w-full grid-cols-3">
            <TabsTrigger value="login" className="text-xs font-medium">
              Sign in
            </TabsTrigger>
            <TabsTrigger value="register" className="text-xs font-medium">
              Register
            </TabsTrigger>
            <TabsTrigger value="license" className="text-xs font-medium">
              License
            </TabsTrigger>
          </TabsList>

          <form onSubmit={onSubmit} className="mt-5 space-y-4">
            <TabsContent value="login" className="mt-0 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="login-username">Username</Label>
                <Input
                  id="login-username"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  className="h-10"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="login-password">Password</Label>
                <Input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-10"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="login-2fa">
                  2FA code{" "}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </Label>
                <Input
                  id="login-2fa"
                  type="text"
                  inputMode="numeric"
                  value={twoFactorCode}
                  onChange={(e) => setTwoFactorCode(e.target.value)}
                  placeholder="000000"
                  className="h-10 font-mono"
                />
              </div>

              <Button
                type="submit"
                className="mt-1 h-10 w-full"
                disabled={submitting || !isReady}
              >
                {submitting ? "Signing in..." : "Sign in"}
              </Button>
            </TabsContent>

            <TabsContent value="register" className="mt-0 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="register-username">Username</Label>
                <Input
                  id="register-username"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Choose a username"
                  className="h-10"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="register-password">Password</Label>
                <Input
                  id="register-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-10"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="register-license">License key</Label>
                <Input
                  id="register-license"
                  type="text"
                  required
                  value={licenseKey}
                  onChange={(e) => setLicenseKey(e.target.value)}
                  placeholder="XXXX-XXXX-XXXX-XXXX"
                  className="h-10 font-mono"
                />
              </div>

              <Button
                type="submit"
                className="mt-1 h-10 w-full"
                disabled={submitting || !isReady}
              >
                {submitting ? "Creating account..." : "Create account"}
              </Button>
            </TabsContent>

            <TabsContent value="license" className="mt-0 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="license-key">License key</Label>
                <Input
                  id="license-key"
                  type="text"
                  required
                  value={licenseKey}
                  onChange={(e) => setLicenseKey(e.target.value)}
                  placeholder="XXXX-XXXX-XXXX-XXXX"
                  className="h-10 font-mono"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="license-2fa">
                  2FA code{" "}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </Label>
                <Input
                  id="license-2fa"
                  type="text"
                  inputMode="numeric"
                  value={twoFactorCode}
                  onChange={(e) => setTwoFactorCode(e.target.value)}
                  placeholder="000000"
                  className="h-10 font-mono"
                />
              </div>

              <Button
                type="submit"
                className="mt-1 h-10 w-full"
                disabled={submitting || !isReady}
              >
                {submitting ? "Verifying..." : "Continue with license"}
              </Button>
            </TabsContent>
          </form>
        </Tabs>
      </CardContent>
    </Card>
  );
}
