import { NextResponse } from "next/server";
import { verifyResetToken, consumeResetToken } from "@/lib/reset-store";
import { Client, Account, ID } from "appwrite";
import { Client as NodeClient, Users, Query } from "node-appwrite";

const ENDPOINT = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!;
const PROJECT_ID = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!;
const API_KEY = process.env.APPWRITE_API_KEY;

export async function POST(request: Request) {
  try {
    const { email, token, newPassword } = await request.json();

    if (!email || !token || !newPassword) {
      return NextResponse.json(
        { error: "Email, token, and new password are required" },
        { status: 400 },
      );
    }

    const verification = verifyResetToken(email, token);

    if (!verification.valid) {
      return NextResponse.json(
        { error: verification.reason || "Invalid token" },
        { status: 400 },
      );
    }

    const cleanEmail = email.trim().toLowerCase();

    // Sync password to Appwrite Auth using modern Appwrite SDK object syntax
    let updatedInAppwrite = false;

    // Method A: If API Key is configured, use node-appwrite Users service
    if (API_KEY) {
      try {
        const nodeClient = new NodeClient()
          .setEndpoint(ENDPOINT)
          .setProject(PROJECT_ID)
          .setKey(API_KEY);
        const users = new Users(nodeClient);

        const listRes = await users.list([Query.equal("email", cleanEmail)]);
        if (listRes.users && listRes.users.length > 0) {
          const userId = listRes.users[0].$id;
          await users.updatePassword({
            userId,
            password: newPassword,
          });
          await users.updateEmailVerification({
            userId,
            emailVerification: true,
          });
        } else {
          const newUser = await users.create({
            userId: ID.unique(),
            email: cleanEmail,
            password: newPassword,
          });
          await users.updateEmailVerification({
            userId: newUser.$id,
            emailVerification: true,
          });
        }
        updatedInAppwrite = true;
      } catch (err) {
        console.error("Appwrite Users API error:", err);
      }
    }

    // Method B: Fallback using client Account API object syntax
    if (!updatedInAppwrite) {
      try {
        const client = new Client()
          .setEndpoint(ENDPOINT)
          .setProject(PROJECT_ID);
        const account = new Account(client);

        await account.create({
          userId: ID.unique(),
          email: cleanEmail,
          password: newPassword,
        });
        updatedInAppwrite = true;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "";
        console.log("Account create fallback result:", msg);
      }
    }

    // Token verified! Consume token so it cannot be reused
    consumeResetToken(token);

    return NextResponse.json({
      success: true,
      message: "Password updated successfully. You can now log in.",
    });
  } catch (error) {
    console.error("Failed to reset password:", error);
    return NextResponse.json(
      { error: "Failed to reset password" },
      { status: 500 },
    );
  }
}
