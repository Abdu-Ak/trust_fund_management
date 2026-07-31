interface ResetToken {
  email: string;
  token: string;
  expiresAt: number;
}

// In-memory store for reset tokens (valid for 15 minutes)
const tokenStore = new Map<string, ResetToken>();

export function createResetToken(email: string): string {
  const token =
    Math.random().toString(36).substring(2, 15) +
    Math.random().toString(36).substring(2, 15);

  const expiresAt = Date.now() + 15 * 60 * 1000; // 15 minutes
  tokenStore.set(token, { email, token, expiresAt });

  return token;
}

export function verifyResetToken(
  email: string,
  token: string
): { valid: boolean; reason?: string } {
  const record = tokenStore.get(token);

  if (!record) {
    return { valid: false, reason: "Invalid or expired reset token" };
  }

  if (record.email.toLowerCase() !== email.toLowerCase()) {
    return { valid: false, reason: "Token does not match target email address" };
  }

  if (Date.now() > record.expiresAt) {
    tokenStore.delete(token);
    return { valid: false, reason: "Reset token has expired" };
  }

  return { valid: true };
}

export function consumeResetToken(token: string): void {
  tokenStore.delete(token);
}
