import { Link } from "react-router-dom";
import { HeartPulse } from "lucide-react";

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
      </div>
    </header>
  );
}
