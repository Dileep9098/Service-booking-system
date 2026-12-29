import mongoose from "mongoose";

const customerProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    alternatePhone: { type: String, trim: true },
    preferredLanguage: { type: String, trim: true, default: "en" },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export default mongoose.models.CustomerProfile ||
  mongoose.model("CustomerProfile", customerProfileSchema);
