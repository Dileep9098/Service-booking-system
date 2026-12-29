import mongoose from "mongoose";

const providerProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    displayName: { type: String, required: true, trim: true },
    bio: { type: String, trim: true, maxlength: 1000 },
    experienceYears: { type: Number, min: 0, default: 0 },
    categories: [{ type: mongoose.Schema.Types.ObjectId, ref: "ServiceCategory" }],
    services: [{ type: mongoose.Schema.Types.ObjectId, ref: "Service" }],
    serviceAreas: [{ type: mongoose.Schema.Types.ObjectId, ref: "ServiceArea" }],
    verificationStatus: {
      type: String,
      enum: ["PENDING", "VERIFIED", "REJECTED", "SUSPENDED"],
      default: "PENDING",
      index: true
    },
    verifiedAt: Date,
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    rejectionReason: { type: String, trim: true },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

providerProfileSchema.index({ verificationStatus: 1, isActive: 1 });

export default mongoose.models.ProviderProfile ||
  mongoose.model("ProviderProfile", providerProfileSchema);
