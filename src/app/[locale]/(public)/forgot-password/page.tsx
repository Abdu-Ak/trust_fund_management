"use client";

import AuthCardLayout from "@/components/auth/AuthCardLayout";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";

export default function ForgotPasswordPage() {
  return (
    <AuthCardLayout
      title="Forgot Password"
      subtitle="Reset your Nabawi Mosque admin account password"
    >
      <ForgotPasswordForm />
    </AuthCardLayout>
  );
}
