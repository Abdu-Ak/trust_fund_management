"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@heroui/react";
import { forgotPasswordSchema, ForgotPasswordFormData } from "@/schemas/auth";
import { useSendResetLinkMutation } from "@/hooks/useAuthMutations";
import { FormInput } from "@/components/common/FormInput";
import { Link, useRouter } from "@/i18n/navigation";
import { Mail, ArrowLeft, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

export default function ForgotPasswordForm() {
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  const params = useParams();
  const router = useRouter();
  const locale = (params.locale as string) || "en";

  const { mutateAsync: sendResetLink, isPending, error: mutationError } = useSendResetLinkMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    try {
      await sendResetLink({ email: data.email, locale });
      setSubmittedEmail(data.email);
    } catch {
      // Error handled via mutationError
    }
  };

  if (submittedEmail) {
    return (
      <div className="space-y-4 text-center py-2">
        <div className="flex justify-center">
          <div className="p-3 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-8 h-8" />
          </div>
        </div>

        <div className="space-y-1">
          <h3 className="text-sm font-bold text-slate-900">Check Your Email Inbox</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            We have sent a magic password reset link to{" "}
            <strong className="text-slate-900 font-semibold">{submittedEmail}</strong>.
            Please check your inbox (including spam/junk folder) and click the link to reset your password.
          </p>
        </div>

        <div className="pt-2">
          <Button
            type="button"
            onClick={() => router.push("/login")}
            className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2.5 rounded-lg shadow-xs transition-colors text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Sign In</span>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {mutationError && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{mutationError instanceof Error ? mutationError.message : "Failed to send reset link"}</span>
        </div>
      )}

      <FormInput
        {...register("email")}
        type="email"
        label="Admin Email Address"
        placeholder="admin@mailinator.com"
        error={errors.email?.message}
        icon={<Mail className="w-4 h-4" />}
      />

      <Button
        type="submit"
        isDisabled={isPending}
        className="w-full bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg shadow-xs transition-colors text-xs flex items-center justify-center gap-2 cursor-pointer"
      >
        {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
        <span>{isPending ? "Sending Link..." : "Send Password Reset Link"}</span>
      </Button>

      <div className="pt-2 text-center">
        <Link
          href="/login"
          className="text-xs font-semibold text-slate-600 hover:text-slate-900 inline-flex items-center gap-1 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Login</span>
        </Link>
      </div>
    </form>
  );
}
