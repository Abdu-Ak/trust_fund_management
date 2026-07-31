"use client";

import React from "react";
import Image from "next/image";
import { usePathname, useParams } from "next/navigation";
import { useRouter } from "@/i18n/navigation";
import { Globe } from "lucide-react";

interface AuthCardLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  showLanguageSwitcher?: boolean;
}

export default function AuthCardLayout({
  title,
  subtitle,
  children,
  showLanguageSwitcher = false,
}: AuthCardLayoutProps) {
  const router = useRouter();
  const params = useParams();
  const pathname = usePathname();
  const locale = (params.locale as string) || "en";

  const toggleLanguage = () => {
    const nextLocale = locale === "en" ? "ml" : "en";
    const newPath = pathname.replace(`/${locale}`, `/${nextLocale}`);
    router.push(newPath);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-50 relative">
      {/* Top Bar with Language Switcher */}
      {showLanguageSwitcher && (
        <div className="absolute top-4 right-4 z-20">
          <button
            type="button"
            onClick={toggleLanguage}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-700 shadow-xs hover:bg-slate-100 transition-colors"
          >
            <Globe className="w-3.5 h-3.5 text-emerald-700" />
            <span>{locale === "en" ? "English" : "മലയാളം"}</span>
          </button>
        </div>
      )}

      <div className="w-full max-w-sm space-y-6 relative z-10">
        {/* Brand logo header */}
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-1">
            <Image
              src="/demo_logo.png"
              alt="Nabawi Mosque Logo"
              width={140}
              height={100}
              priority
              className="h-20 w-auto object-contain"
            />
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            {title}
          </h1>
          <p className="text-xs text-slate-500">{subtitle}</p>
        </div>

        {/* Card Container */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-6 space-y-5">
          {children}
        </div>

        <div className="text-center text-xs text-slate-400">
          Powered by Next.js &amp; Appwrite • Secured System
        </div>
      </div>
    </div>
  );
}
