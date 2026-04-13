import mongoose, { Schema, Document, Model } from "mongoose";

// Define the shape of the Web Push Subscription token
export interface IPushSubscription {
  endpoint: string;
  expirationTime?: number | null;
  keys: {
    p256dh: string;
    auth: string;
  };
}

// Define the TypeScript interface for strict typing across the app
export interface IUser extends Document {
  googleId: string;
  email: string;
  name?: string;
  picture?: string;
  googleAccessToken?: string;
  googleRefreshToken?: string;
  plan: "free" | "pro";
  credits: number;
  pushSubscription?: IPushSubscription[];
  createdAt: Date;
  updatedAt: Date;
}

// Define the Mongoose schema
const UserSchema: Schema<IUser> = new Schema(
  {
    googleId: { 
      type: String, 
      required: true, 
      unique: true 
    },
    email: { 
      type: String, 
      required: true, 
      unique: true 
    },
    name: { 
      type: String 
    },
    picture: { 
      type: String 
    },
    // Tokens for Google Calendar API access (stored securely)
    googleAccessToken: { 
      type: String 
    },
    googleRefreshToken: { 
      type: String 
    },
    plan: { 
      type: String, 
      enum: ["free", "pro"], 
      default: "free" 
    },
    credits: { 
      type: Number, 
      default: 10 // MVP free tier limits
    },
    // The Web Push Subscription token for sending background notifications
    pushSubscription: [{
      endpoint: String,
      expirationTime: Schema.Types.Mixed, // Sometimes null, sometimes a number
      keys: {
        p256dh: String,
        auth: String,
      },
    }],
  },
  { 
    timestamps: true, // Automatically manages createdAt and updatedAt
    collection: "user"
  }
);

// Prevent model recompilation errors during Next.js hot-reloads
const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

export default User;