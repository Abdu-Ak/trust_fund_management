import { NextResponse } from "next/server";
import { createResetToken } from "@/lib/reset-store";
import { buildResetPasswordHtml, sendEmail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const { email, locale = "en" } = await request.json();

    if (!email || typeof email !== "string") {
      return NextResponse.json(
        { error: "Valid email address is required" },
        { status: 400 }
      );
    }

    const token = createResetToken(email);

    // Build reset magic link URL
    const host = request.headers.get("host") || "localhost:3000";
    const protocol = host.includes("localhost") ? "http" : "https";
    const resetUrl = `${protocol}://${host}/${locale}/reset-password?token=${token}&email=${encodeURIComponent(
      email
    )}`;

    // Build branded HTML email
    const html = buildResetPasswordHtml(resetUrl);

    // Dispatch real email via Gmail SMTP
    const result = await sendEmail({
      to: email,
      subject: "Reset Password - Nabawi Mosque Trust Fund",
      html,
    });

    return NextResponse.json({
      success: true,
      message: `Password reset link sent to ${email}`,
      messageId: result.messageId,
    });
  } catch (error) {
    console.error("Failed to send reset link:", error);
    return NextResponse.json(
      { error: "Failed to send reset link email" },
      { status: 500 }
    );
  }
}
