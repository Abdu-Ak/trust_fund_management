import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Client, Account, TablesDB } from "appwrite";
import { Query } from "appwrite";
import type { UserRole, AuthUser } from "./auth";

/**
 * Server-side session check for use in Server Components and Layouts.
 * Unlike proxy (renamed from middleware), this runs in full Node.js environment
 * and can use the full Appwrite SDK to validate sessions.
 */
export async function requireAuth(locale: string = "en"): Promise<AuthUser> {
  const cookieStore = await cookies();

  // Build a fresh Appwrite client with cookies forwarded
  const client = new Client()
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!);

  // Forward all session cookies to Appwrite
  const allCookies = cookieStore.getAll();
  const cookieHeader = allCookies.map((c) => `${c.name}=${c.value}`).join("; ");
  client.headers["Cookie"] = cookieHeader;

  const account = new Account(client);
  const tables = new TablesDB(client);

  try {
    const user = await account.get();

    // Fetch role from users_meta table
    const metaResult = await tables.listRows({
      databaseId: process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!,
      tableId: process.env.NEXT_PUBLIC_APPWRITE_USERS_META_COLLECTION_ID!,
      queries: [Query.equal("user_id", user.$id)],
    });

    const meta = metaResult.rows[0] as { role?: UserRole } | undefined;

    return {
      $id: user.$id,
      email: user.email,
      name: user.name,
      role: meta?.role ?? "admin",
    };
  } catch {
    // No valid session → redirect to login
    redirect(`/${locale}/login`);
  }
}

/**
 * Same as requireAuth but returns null instead of redirecting.
 * Use this when you want to handle unauthenticated state yourself.
 */
export async function getServerUser(locale: string = "en"): Promise<AuthUser | null> {
  try {
    return await requireAuth(locale);
  } catch {
    return null;
  }
}
