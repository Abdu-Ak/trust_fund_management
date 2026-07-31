import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { account } from "@/lib/appwrite";

export async function POST() {
  try {
    try {
      await account.deleteSession({ sessionId: "current" });
    } catch {
      // Ignore if no Appwrite session active
    }

    const cookieStore = await cookies();
    cookieStore.delete("trust_fund_session");

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to logout" }, { status: 500 });
  }
}
