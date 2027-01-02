import mongoose from "mongoose";

const providerDocumentSchema = new mongoose.Schema(
  {
    provider: { type: mongoose.Schema.Types.ObjectId, ref: "ProviderProfile", required: true, index: true },
    documentType: {
      type: String,
      enum: ["IDENTITY", "ADDRESS", "SKILL_CERTIFICATE", "BUSINESS_REGISTRATION", "OTHER"],
      required: true
    },
    fileUrl: { type: String, required: true, trim: true },
    fileName: { type: String, trim: true },
    mimeType: { type: String, trim: true },
    sizeBytes: { type: Number, min: 0 },
    reviewStatus: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED"],
      default: "PENDING",
      index: true
    },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    reviewedAt: Date,
    reviewReason: { type: String, trim: true }
  },
  { timestamps: true }
);

export default mongoose.models.ProviderDocument ||
  mongoose.model("ProviderDocument", providerDocumentSchema);
