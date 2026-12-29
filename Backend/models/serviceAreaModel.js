import mongoose from "mongoose";

const serviceAreaSchema = new mongoose.Schema(
  {
    city: { type: mongoose.Schema.Types.ObjectId, ref: "City", required: true, index: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true, lowercase: true },
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], required: true }
    },
    radiusMeters: { type: Number, min: 0, default: 5000 },
    isActive: { type: Boolean, default: true, index: true }
  },
  { timestamps: true }
);

serviceAreaSchema.index({ city: 1, slug: 1 }, { unique: true });
serviceAreaSchema.index({ location: "2dsphere" });

export default mongoose.models.ServiceArea ||
  mongoose.model("ServiceArea", serviceAreaSchema);
