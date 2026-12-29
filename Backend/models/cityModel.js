import mongoose from "mongoose";

const citySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true, lowercase: true, unique: true, index: true },
    state: { type: String, required: true, trim: true, default: "Madhya Pradesh" },
    country: { type: String, required: true, trim: true, default: "India" },
    isActive: { type: Boolean, default: true, index: true }
  },
  { timestamps: true }
);

export default mongoose.models.City || mongoose.model("City", citySchema);
