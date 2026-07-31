"use client";

import { useTranslations } from "next-intl";
import AuthCardLayout from "@/components/auth/AuthCardLayout";
import LoginForm from "@/components/auth/LoginForm";

export default function LoginPage() {
  const t = useTranslations("auth");

  return (
    <AuthCardLayout
      title={t("appTitle")}
      subtitle="Community Canteen & Financial Management"
      showLanguageSwitcher
    >
      <LoginForm />
    </AuthCardLayout>
  );
}
