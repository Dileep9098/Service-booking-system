import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema(
  {
    category: { type: mongoose.Schema.Types.ObjectId, ref: "ServiceCategory", required: true, index: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true, lowercase: true },
    description: { type: String, trim: true },
    image: { type: String, trim: true },
    pricingModel: {
      type: String,
      enum: ["FIXED", "INSPECTION_FEE", "HOURLY", "QUOTATION_BASED"],
      required: true
    },
    initialEstimatePaise: { type: Number, min: 0 },
    inspectionFeePaise: { type: Number, min: 0 },
    hourlyRatePaise: { type: Number, min: 0 },
    advancePercentage: { type: Number, min: 0, max: 100, default: 20 },
    isActive: { type: Boolean, default: true, index: true }
  },
  { timestamps: true }
);

serviceSchema.index({ category: 1, slug: 1 }, { unique: true });

export default mongoose.models.Service || mongoose.model("Service", serviceSchema);
