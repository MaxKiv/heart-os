import { useConvexAuth } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { Button } from "@/components/ui/button";
import { Authenticated, Unauthenticated } from "convex/react";
import { Link } from "react-router-dom";
import { HeartPulse, LogOut } from "lucide-react";

export default function Header() {
  return (
    <header className="backdrop-blur-sm bg-white/90 shadow-md fixed w-full top-0 z-50 border-b border-gray-200">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        {/* Branding */}
        <Link
          to="/"
          className="flex items-center gap-2 hover:opacity-90 transition"
        >
          <HeartPulse className="text-rose-500 w-6 h-6 animate-pulse" />
          <span className="text-xl font-semibold tracking-tight text-gray-800">
            Holland Hybrid Heart
          </span>
        </Link>

        {/* Auth Buttons */}
        <div className="hidden md:flex items-center space-x-4">
          <Unauthenticated>
            <Button variant="outline" asChild>
              <Link to="/auth">Sign In</Link>
            </Button>
          </Unauthenticated>

          <Authenticated>
            <SignOutButton />
          </Authenticated>
        </div>
      </div>
    </header>
  );
}

function SignOutButton() {
  const { isAuthenticated } = useConvexAuth();
  const { signOut } = useAuthActions();

  return (
    <>
      {isAuthenticated && (
        <Button
          variant="outline"
          className="flex items-center gap-1 text-sm text-red-600 hover:text-red-700"
          onClick={() => void signOut()}
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </Button>
      )}
    </>
  );
}
