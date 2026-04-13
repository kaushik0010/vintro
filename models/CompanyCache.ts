import mongoose, { Schema, Document, Model } from "mongoose";

// Define the TypeScript interface for strict typing
export interface ICompanyCache extends Document {
  domain: string;
  lastScraped: Date;
  rawScrapedText: string;
  companyName?: string;
  recentNews?: string;
  strategicSignals?: string; // Updated from just "hiringSignals"
}

// Define the Mongoose schema
const CompanyCacheSchema: Schema<ICompanyCache> = new Schema(
  {
    domain: { 
      type: String, 
      required: true, 
      unique: true,
      lowercase: true, // Ensure "Acme.com" and "acme.com" hit the same cache
      trim: true
    },
    // The date the TinyFish agent last ran on this domain
    lastScraped: { 
      type: Date, 
      default: Date.now 
    },
    // The raw JSON/Text payload returned by TinyFish before LLM processing
    rawScrapedText: { 
      type: String, 
      required: true 
    },
    companyName: { 
      type: String 
    },
    recentNews: { 
      type: String 
    },
    strategicSignals: { 
      type: String 
    }
  },
  { 
    timestamps: true,
    collection: "companycache" 
  }
);

// TTL Index: Automatically delete the document 7 days (604,800 seconds) after `lastScraped`
// This keeps the cache fresh and reduces MongoDB storage costs.
CompanyCacheSchema.index({ lastScraped: 1 }, { expireAfterSeconds: 604800 });

// Prevent model recompilation errors during Next.js hot-reloads
const CompanyCache: Model<ICompanyCache> = 
  mongoose.models.CompanyCache || mongoose.model<ICompanyCache>("CompanyCache", CompanyCacheSchema);

export default CompanyCache;