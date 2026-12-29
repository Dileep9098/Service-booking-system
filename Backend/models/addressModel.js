import mongoose from "mongoose";

const addressSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "CustomerProfile", required: true, index: true },
    label: { type: String, trim: true, default: "Home" },
    recipientName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    addressLine: { type: String, required: true, trim: true },
    landmark: { type: String, trim: true },
    city: { type: mongoose.Schema.Types.ObjectId, ref: "City", required: true, index: true },
    serviceArea: { type: mongoose.Schema.Types.ObjectId, ref: "ServiceArea", required: true, index: true },
    pincode: { type: String, required: true, trim: true },
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: {
        type: [Number],
        validate: {
          validator: (value) =>
            Array.isArray(value) &&
            value.length === 2 &&
            value[0] >= -180 &&
            value[0] <= 180 &&
            value[1] >= -90 &&
            value[1] <= 90,
          message: "Location coordinates must be [longitude, latitude]"
        }
      }
    },
    isDefault: { type: Boolean, default: false }
  },
  { timestamps: true }
);

addressSchema.index({ location: "2dsphere" });

export default mongoose.models.Address || mongoose.model("Address", addressSchema);
