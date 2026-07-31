export type UserRole = "superadmin" | "admin";

export interface UserMeta {
  $id: string;
  user_id: string;
  role: UserRole;
  display_name: string;
}

export interface AuthUser {
  $id: string;
  email: string;
  name: string;
  role: UserRole;
}

export async function login(email: string, password: string): Promise<AuthUser> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Login failed");
  }

  return data.user;
}

export async function logout(): Promise<void> {
  await fetch("/api/auth/logout", {
    method: "POST",
  });
}

export async function getUser(): Promise<AuthUser | null> {
  try {
    const res = await fetch("/api/auth/me");
    if (!res.ok) return null;
    const data = await res.json();
    return data.user || null;
  } catch {
    return null;
  }
}

export function isSuperAdmin(role: UserRole): boolean {
  return role === "superadmin";
}

export function canManageAdmins(role: UserRole): boolean {
  return role === "superadmin";
}
