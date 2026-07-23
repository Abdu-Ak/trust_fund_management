import { account, databases, APPWRITE_DATABASE_ID, USERS_META_COLLECTION_ID } from "./appwrite";
import { Query } from "appwrite";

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

export async function login(email: string, password: string): Promise<void> {
  // SDK v16+: use object-param style instead of positional args
  await account.createEmailPasswordSession({ email, password });
}

export async function logout(): Promise<void> {
  // SDK v16+: pass sessionId as object property
  await account.deleteSession({ sessionId: "current" });
}

export async function getUser(): Promise<AuthUser | null> {
  try {
    const user = await account.get();
    // SDK v16+: use object-param style for listDocuments
    const metaResult = await databases.listDocuments({
      databaseId: APPWRITE_DATABASE_ID,
      collectionId: USERS_META_COLLECTION_ID,
      queries: [Query.equal("user_id", user.$id)],
    });

    const meta = metaResult.documents[0] as unknown as UserMeta | undefined;
    return {
      $id: user.$id,
      email: user.email,
      name: user.name,
      role: meta?.role ?? "admin",
    };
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
