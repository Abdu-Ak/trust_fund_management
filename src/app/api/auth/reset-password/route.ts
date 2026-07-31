import { NextResponse } from "next/server";
import { verifyResetToken, consumeResetToken } from "@/lib/reset-store";

export async function POST(request: Request) {
  try {
    const { email, token, newPassword } = await request.json();

    if (!email || !token || !newPassword) {
      return NextResponse.json(
        { error: "Email, token, and new password are required" },
        { status: 400 }
      );
    }

    const verification = verifyResetToken(email, token);

    if (!verification.valid) {
      return NextResponse.json(
        { error: verification.reason || "Invalid token" },
        { status: 400 }
      );
    }

    // Token verified! Consume token so it cannot be reused
    consumeResetToken(token);

    return NextResponse.json({
      success: true,
      message: "Password reset successfully. You can now log in.",
    });
  } catch (error) {
    console.error("Failed to reset password:", error);
    return NextResponse.json(
      { error: "Failed to reset password" },
      { status: 500 }
    );
  }
}
