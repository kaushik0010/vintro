import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

// toNextJsHandler automatically maps Better Auth's internal endpoints 
// (like /sign-in, /sign-out, /callback) to Next.js GET and POST handlers.
export const { GET, POST } = toNextJsHandler(auth);