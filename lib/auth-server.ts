import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function getServerSession() {
  // Better Auth needs the request headers to verify the session cookie
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  
  return session;
}