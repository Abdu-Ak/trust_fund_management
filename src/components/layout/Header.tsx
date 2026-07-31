"use client";

import { usePathname, useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useAuth } from "@/context/AuthContext";
import { Menu, Globe, User } from "lucide-react";

interface HeaderProps {
  onToggleSidebar: () => void;
}

export default function Header({ onToggleSidebar }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const locale = useLocale();
  const { user } = useAuth();

  const toggleLanguage = () => {
    const nextLocale = locale === "en" ? "ml" : "en";
    const newPath = pathname.replace(`/${locale}`, `/${nextLocale}`);
    router.push(newPath);
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 sticky top-0 z-30 px-4 lg:px-8 flex items-center justify-between shadow-xs">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="lg:hidden p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
          aria-label="Toggle Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>
        <span className="text-sm font-bold text-slate-800 hidden sm:inline-block">
          Community Trust Fund Management
        </span>
      </div>

      <div className="flex items-center gap-3">
        {/* Locale Toggle */}
        <button
          type="button"
          onClick={toggleLanguage}
          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 border border-slate-200 text-slate-700 hover:bg-slate-200 transition-colors flex items-center gap-1.5"
        >
          <Globe className="w-3.5 h-3.5 text-emerald-700" />
          <span>{locale === "en" ? "English" : "മലയാളം"}</span>
        </button>

        {/* User Info Badge */}
        {user && (
          <div className="hidden sm:flex items-center gap-2.5 pl-3 border-l border-slate-200">
            <div className="w-8 h-8 rounded-full bg-emerald-700 text-white font-bold text-xs flex items-center justify-center shrink-0">
              {(user.name || "U").charAt(0).toUpperCase()}
            </div>
            <div className="text-left">
              <p className="text-xs font-semibold text-slate-900 leading-tight">
                {user.name}
              </p>
              <span className="text-[10px] text-emerald-700 font-medium capitalize block">
                {user.role}
              </span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
