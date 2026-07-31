"use client";

import { useSearchParams } from "next/navigation";
import AuthCardLayout from "@/components/auth/AuthCardLayout";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";

  return (
    <AuthCardLayout
      title="Set New Password"
      subtitle={`Choose a new secure password for ${email}`}
    >
      <ResetPasswordForm />
    </AuthCardLayout>
  );
}
