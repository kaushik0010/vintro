import { v2 as cloudinary } from "cloudinary";

// Configure Cloudinary with your environment variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Uploads a PDF Buffer to Cloudinary and returns the secure URL.
 * @param pdfBuffer - The generated PDF as a Node.js Buffer
 * @param fileName - A unique name (usually the domain + timestamp)
*/

export async function uploadPdfToCloudinary(pdfBuffer: Buffer, fileName: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: "raw", // PDFs are 'raw' files in Cloudinary terms
        public_id: `vintro/${fileName}`,
        format: "pdf",
        tags: ["vintro-briefing", "temporary"], // Tagged for 7-day cleanup logic
        overwrite: true,
      },
      (error, result) => {
        if (error) {
          console.error("Cloudinary Upload Error:", error);
          return reject(error);
        }
        // Return the secure HTTPS URL
        resolve(result?.secure_url || "");
      }
    );

    // Write the buffer to the stream
    uploadStream.end(pdfBuffer);
  });
}