import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("trust_fund_session")?.value;

    if (!sessionCookie) {
      return NextResponse.json({ user: null }, { status: 401 });
    }

    try {
      const parsed = JSON.parse(sessionCookie);
      if (parsed?.user) {
        return NextResponse.json({ user: parsed.user });
      }
    } catch {
      // Invalid cookie format
    }

    return NextResponse.json({ user: null }, { status: 401 });
  } catch {
    return NextResponse.json({ user: null }, { status: 500 });
  }
}
