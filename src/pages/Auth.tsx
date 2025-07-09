import { useState } from "react";
import { useAuthActions } from "@convex-dev/auth/react";
import { useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  AlertCircle,
  HeartPulse,
  Key,
} from "lucide-react";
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
import clsx from "clsx";

type Mode = "login" | "signup" | "research-code";

export default function AuthPage() {
  const { signIn } = useAuthActions();
  const navigate = useNavigate();

  const [mode, setMode] = useState<Mode>("login");
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [researchCode, setResearchCode] = useState("");

  // Research access code - loaded from environment variable
  const VALID_RESEARCH_CODE = import.meta.env.VITE_RESEARCH_ACCESS_CODE;

  return (
    <div className="flex min-h-screen w-full bg-gray-100">
      {/* Sidebar */}
      <div className="hidden md:flex w-1/2 bg-gradient-to-br from-rose-500 to-pink-400 text-white flex-col items-center justify-center p-10 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('/images/heart-bg.jpg')] bg-cover bg-center" />
        <div className="relative z-10 text-center space-y-4">
          <HeartPulse className="w-12 h-12 mx-auto text-white animate-pulse" />
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-pink-100 to-white">
            Holland Hybrid Heart
          </h1>
          <p className="text-lg">
            Real-time control and monitoring of the mock circulation loop and
            heart
          </p>
        </div>
      </div>

      {/* Auth Card */}
      <div className="flex w-full md:w-1/2 items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-md">
          <Card className="shadow-xl border border-gray-200">
            <CardHeader>
              <CardTitle className="text-2xl font-bold">
                {mode === "login"
                  ? "Welcome Back"
                  : mode === "research-code"
                    ? "Access Required"
                    : "Join the Project"}
              </CardTitle>
              <CardDescription>
                {mode === "login"
                  ? "Log in to access the dashboard"
                  : mode === "research-code"
                    ? "Please enter the access code to sign up"
                    : "Create an account to get started"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                key={mode} // Force React to create a fresh form when mode changes
                onSubmit={async (e) => {
                  e.preventDefault();
                  setError(null);

                  if (mode === "research-code") {
                    // Handle research code validation
                    const formData = new FormData(e.target as HTMLFormElement);
                    const code = formData.get("researchCode") as string;

                    if (code === VALID_RESEARCH_CODE) {
                      setMode("signup");
                      setResearchCode(""); // Clear the research code from memory
                      setError(null); // Clear any errors
                      // Reset the form to ensure no field contamination
                      (e.target as HTMLFormElement).reset();
                    } else {
                      setError(
                        "Invalid research access code. Please contact the research team for the correct code.",
                      );
                    }
                    return;
                  }

                  // Handle login/signup
                  const formData = new FormData(e.target as HTMLFormElement);
                  formData.set("flow", mode === "login" ? "signIn" : "signUp");

                  try {
                    await signIn("password", formData);
                    navigate("/");
                  } catch (error: any) {
                    setError(
                      mode === "login"
                        ? "Invalid email or password."
                        : "An account with this email already exists.",
                    );
                  }
                }}
              >
                <div className="flex flex-col gap-6">
                  {mode === "research-code" ? (
                    // Research Code Form
                    <>
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                        <div className="flex items-start gap-3">
                          <Key className="w-5 h-5 text-blue-600 mt-0.5" />
                          <div>
                            <h4 className="text-sm font-semibold text-blue-900 mb-1">
                              Restricted Access
                            </h4>
                            <p className="text-xs text-blue-800">
                              This system is exclusively for authorized Holland
                              Hybrid Heart research team members. The access
                              code is distributed internally.
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="grid gap-3">
                        <Label htmlFor="researchCode">
                          Research Access Code
                        </Label>
                        <div className="relative">
                          <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                          <Input
                            id="researchCode"
                            name="researchCode"
                            type="text"
                            placeholder="Enter your research access code"
                            required
                            aria-invalid={!!error}
                            className={clsx("pl-10", error && "border-red-500")}
                            value={researchCode}
                            onChange={(e) => setResearchCode(e.target.value)}
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    // Email/Password Form for login and signup
                    <>
                      <div className="grid gap-3">
                        <Label htmlFor="email">Email</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                          <Input
                            id="email"
                            name="email"
                            type="email"
                            required
                            aria-invalid={!!error}
                            className={clsx("pl-10", error && "border-red-500")}
                          />
                        </div>
                      </div>
                      <div className="grid gap-3">
                        <div className="flex items-center">
                          <Label htmlFor="password">Password</Label>
                          {mode === "login" && (
                            <a
                              href="/reset"
                              className="ml-auto text-sm underline-offset-4 hover:underline"
                            >
                              Forgot password?
                            </a>
                          )}
                        </div>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                          <Input
                            id="password"
                            name="password"
                            type={showPassword ? "text" : "password"}
                            required
                            aria-invalid={!!error}
                            className={clsx("pl-10", error && "border-red-500")}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                    </>
                  )}

                  {error && (
                    <div className="flex items-center gap-2 bg-red-100 border border-red-400 text-red-700 rounded px-3 py-2 mt-2 animate-shake">
                      <AlertCircle className="w-4 h-4 text-red-500" />
                      <span className="text-xs font-medium">{error}</span>
                    </div>
                  )}

                  <Button type="submit" className="w-full">
                    {mode === "login"
                      ? "Log In"
                      : mode === "research-code"
                        ? "Verify Access Code"
                        : "Sign Up"}
                  </Button>

                  <div className="mt-4 text-center text-sm">
                    {mode === "login" ? (
                      <>
                        Don’t have an account?{" "}
                        <button
                          type="button"
                          className="underline underline-offset-4"
                          onClick={() => setMode("research-code")}
                        >
                          Sign up
                        </button>
                      </>
                    ) : mode === "research-code" ? (
                      <>
                        Already have an account?{" "}
                        <button
                          type="button"
                          className="underline underline-offset-4"
                          onClick={() => setMode("login")}
                        >
                          Log in
                        </button>
                      </>
                    ) : (
                      <>
                        Already have an account?{" "}
                        <button
                          type="button"
                          className="underline underline-offset-4"
                          onClick={() => setMode("login")}
                        >
                          Log in
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
