import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { Client, Account, TablesDB, Query } from "appwrite";
import { APPWRITE_DATABASE_ID, ADMINS_TABLE_ID } from "@/lib/appwrite";
import { AuthUser } from "@/lib/auth";

/**
 * Creates a fresh per-request Appwrite client.
 * Using a shared singleton client in API routes is unsafe — calling
 * setSession() on it would mutate global state across concurrent requests.
 */
function createAppwriteClient() {
  return new Client()
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!);
}

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 },
      );
    }

    const cleanEmail = email.trim().toLowerCase();

    // 1. Fresh per-request client (no session yet)
    const client = createAppwriteClient();
    const account = new Account(client);

    // 2. Authenticate via Appwrite Auth
    let sessionSecret: string;
    let sessionUserId: string;
    try {
      const session = await account.createEmailPasswordSession({
        email: cleanEmail,
        password,
      });
      sessionSecret = session.secret;
      sessionUserId = session.userId; // always populated, unlike secret
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Invalid credentials";
      return NextResponse.json({ error: msg }, { status: 401 });
    }

    // 3. Apply session so subsequent SDK calls are authenticated
    client.setSession(sessionSecret);

    // 4. Look up the admin row using the new TablesDB API
    let dbUser: {
      name: string;
      email: string;
      role: "superadmin" | "admin";
      status: "active" | "inactive";
    } | null = null;

    if (APPWRITE_DATABASE_ID && ADMINS_TABLE_ID) {
      try {
        const tablesDB = new TablesDB(client);
        const res = await tablesDB.listRows({
          databaseId: APPWRITE_DATABASE_ID,
          tableId: ADMINS_TABLE_ID,
          queries: [Query.equal("email", cleanEmail)],
        });

        if (res.rows?.length > 0) {
          const row = res.rows[0] as unknown as {
            name?: string;
            email?: string;
            role?: string;
            status?: string;
          };
          dbUser = {
            name: row.name || "",
            email: row.email || "",
            role: (row.role as "superadmin" | "admin") || "admin",
            status: (row.status as "active" | "inactive") || "active",
          };
        }
      } catch (err) {
        console.error("Admins table query failed:", err);
        return NextResponse.json(
          { error: "You do not have admin access. Contact the Admin." },
          { status: 403 },
        );
      }
    }

    // 5. Block if no admin row found
    if (!dbUser) {
      return NextResponse.json(
        { error: "You do not have admin access. Contact the Admin." },
        { status: 403 },
      );
    }

    // 6. Block if account is inactive
    if (dbUser.status === "inactive") {
      return NextResponse.json(
        {
          error:
            "Your admin account has been deactivated. Contact the Admin.",
        },
        { status: 403 },
      );
    }

    // 7. Build AuthUser from session + DB row (no extra round-trip needed)
    //    We avoid account.get() because session.secret can be empty on Appwrite Cloud,
    //    which leaves the client as a "guest" and causes a scope error.
    const authUser: AuthUser = {
      $id: sessionUserId,
      email: cleanEmail,
      name: dbUser.name || "Admin User",
      role: dbUser.role,
    };

    // 8. Write httpOnly session cookie
    const cookieStore = await cookies();
    cookieStore.set(
      "trust_fund_session",
      JSON.stringify({ user: authUser, secret: sessionSecret }),
      {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7, // 7 days
      },
    );

    return NextResponse.json({ user: authUser });
  } catch (err) {
    console.error("Login route error:", err);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
