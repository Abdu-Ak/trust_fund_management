"use client";

import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@heroui/react";
import { loginSchema, LoginFormData } from "@/schemas/auth";
import { useLoginMutation } from "@/hooks/useAuthMutations";
import { FormInput } from "@/components/common/FormInput";
import { Link, useRouter } from "@/i18n/navigation";
import { AlertCircle, Lock, Mail, Loader2 } from "lucide-react";

export default function LoginForm() {
  const t = useTranslations("auth");
  const router = useRouter();

  const { mutateAsync: loginMutation, isPending, error: mutationError } = useLoginMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "admin@trustfund.org",
      password: "password123",
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      await loginMutation(data);
      router.push("/dashboard");
    } catch {
      // Error handled via mutationError
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-bold text-slate-900">{t("login")}</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Enter credentials to manage trust fund records
        </p>
      </div>

      {mutationError && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{mutationError instanceof Error ? mutationError.message : t("loginError")}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormInput
          {...register("email")}
          type="email"
          label={t("email")}
          placeholder="admin@trustfund.org"
          error={errors.email?.message}
          icon={<Mail className="w-4 h-4" />}
        />

        <FormInput
          {...register("password")}
          type="password"
          label={t("password")}
          placeholder="••••••••"
          error={errors.password?.message}
          icon={<Lock className="w-4 h-4" />}
          topRightElement={
            <Link
              href="/forgot-password"
              className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 transition-colors"
            >
              Forgot Password?
            </Link>
          }
        />

        <Button
          type="submit"
          isDisabled={isPending}
          className="w-full bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg shadow-xs transition-colors text-xs flex items-center justify-center gap-2 cursor-pointer"
        >
          {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          <span>{isPending ? t("loggingIn") : t("loginButton")}</span>
        </Button>
      </form>
    </div>
  );
}
