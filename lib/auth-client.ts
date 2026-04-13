import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";
import type { auth } from "./auth"; // Import the type of your backend auth instance

// Initialize the Better Auth client for React
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  plugins: [
    // This plugin tells the frontend exactly what custom fields 
    // exist on the user object from your backend configuration
    inferAdditionalFields<typeof auth>(),
  ],
});

// Export the specific hooks and functions we need for our UI components
export const { 
  signIn, 
  signOut, 
  useSession 
} = authClient;