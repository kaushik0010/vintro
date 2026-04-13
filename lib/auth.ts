import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";

// Assert the environment variable exists to satisfy TypeScript
const MONGODB_URI = process.env.MONGODB_URI as string;

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable inside .env.local");
}

// Initialize the native MongoDB client synchronously
const client = new MongoClient(MONGODB_URI);
const db = client.db();

export const auth = betterAuth({
  // Pass the synchronous db instance and the client (enables database transactions)
  database: mongodbAdapter(db, { client }),

  // Enable email/password login as a fallback if they don't use Google
  emailAndPassword: {
    enabled: true,
  },

  // Configure Google OAuth
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      accessType: "offline",
      prompt: "consent",
    },
  },

  // Advanced Security Features
  rateLimit: {
    window: 60, // time window in seconds
    max: 100, // max requests per window per IP
  },

  // 1. ADD THIS CUSTOM PLUGIN TO EXTEND THE SCHEMA
  plugins: [
    {
      id: "vintro-webhook-schema",
      schema: {
        account: {
          fields: {
            calendarSyncToken: { type: "string", required: false },
            calendarWebhookChannelId: { type: "string", required: false },
            calendarWebhookExpiresAt: { type: "date", required: false },
          }
        },
        user: {
          fields: {
            // We store the array of device subscriptions as a JSON string
            pushSubscriptions: { type: "string", required: false } 
          }
        }
      }
    }
  ],

  user: {
    // Sync our custom schema fields (like 'credits' and 'plan') 
    // directly into the Better Auth session object
    additionalFields: {
      credits: {
        type: "number",
        defaultValue: 10,
      },
      plan: {
        type: "string",
        defaultValue: "free",
      },
    },
  },
});