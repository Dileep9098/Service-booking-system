import mongoose from "mongoose";

const bookingSnapshotSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: true, trim: true },
    customerPhone: { type: String, required: true, trim: true },
    addressLine: { type: String, required: true, trim: true },
    landmark: { type: String, trim: true },
    pincode: { type: String, required: true, trim: true },
    serviceName: { type: String, required: true, trim: true },
    categoryName: { type: String, trim: true },
    initialEstimatePaise: { type: Number, min: 0 },
    pricingModel: {
      type: String,
      enum: ["FIXED", "INSPECTION_FEE", "HOURLY", "QUOTATION_BASED"]
    },
    advancePercentage: { type: Number, min: 0, max: 100 }
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    bookingNumber: { type: String, required: true, unique: true, index: true },
    source: { type: String, enum: ["WEBSITE", "WHATSAPP", "ADMIN"], required: true, default: "WEBSITE" },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "CustomerProfile", required: true, index: true },
    address: { type: mongoose.Schema.Types.ObjectId, ref: "Address", required: true, index: true },
    city: { type: mongoose.Schema.Types.ObjectId, ref: "City", required: true, index: true },
    serviceArea: { type: mongoose.Schema.Types.ObjectId, ref: "ServiceArea", required: true, index: true },
    service: { type: mongoose.Schema.Types.ObjectId, ref: "Service", required: true, index: true },
    description: { type: String, required: true, trim: true },
    preferredVisitAt: Date,
    attachmentUrls: [{ type: String, trim: true }],
    snapshot: { type: bookingSnapshotSchema, required: true },
    status: {
      type: String,
      enum: [
        "PENDING_ADMIN_REVIEW",
        "APPROVED",
        "REJECTED",
        "AWAITING_PROVIDER",
        "PROVIDER_ASSIGNED",
        "PROVIDER_ACCEPTED",
        "PROVIDER_REJECTED",
        "INSPECTION_SCHEDULED",
        "INSPECTION_COMPLETED",
        "QUOTATION_PENDING",
        "QUOTATION_SUBMITTED",
        "QUOTATION_APPROVED",
        "QUOTATION_REJECTED",
        "WORK_IN_PROGRESS",
        "WORK_COMPLETED",
        "CUSTOMER_CONFIRMED",
        "CANCELLED",
        "DISPUTED"
      ],
      default: "PENDING_ADMIN_REVIEW",
      index: true
    },
    rejectionReason: { type: String, trim: true },
    cancelledAt: Date,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
  },
  { timestamps: true }
);

bookingSchema.index({ status: 1, createdAt: -1 });
bookingSchema.index({ city: 1, serviceArea: 1, status: 1 });

export default mongoose.models.Booking || mongoose.model("Booking", bookingSchema);
