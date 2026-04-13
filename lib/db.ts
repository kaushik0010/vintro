import mongoose from "mongoose";

// Assert the environment variable exists to satisfy TypeScript
const MONGODB_URI = process.env.MONGODB_URI as string;

if (!MONGODB_URI) {
  throw new Error(
    "Please define the MONGODB_URI environment variable inside .env.local"
  );
}

/**
 * Extend the global object to hold our cached connection.
 * This prevents connections from growing exponentially across hot reloads.
 */
interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongoose: MongooseCache;
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

/**
 * Connects to MongoDB or returns the existing cached connection.
 */
export async function connectToDatabase() {
  // Return the cached connection if it exists
  if (cached.conn) {
    return cached.conn;
  }

  // If a connection is not already in progress, start one
  if (!cached.promise) {
    const opts = {
      bufferCommands: false, // Disable Mongoose buffering to fail fast if DB is down
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      console.log("🔥 Successfully connected to MongoDB for Vintro");
      return mongoose;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    console.error("❌ Failed to connect to MongoDB", error);
    throw error;
  }

  return cached.conn;
}