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
    bookingType: { type: String, enum: ["DIRECT", "INSPECTION"], default: "DIRECT", index: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "CustomerProfile", index: true },
    address: { type: mongoose.Schema.Types.ObjectId, ref: "Address", index: true },
    city: { type: mongoose.Schema.Types.ObjectId, ref: "City", index: true },
    serviceArea: { type: mongoose.Schema.Types.ObjectId, ref: "ServiceArea", index: true },
    service: { type: mongoose.Schema.Types.ObjectId, ref: "Service", index: true },
    guestName: { type: String, trim: true },
    guestPhone: { type: String, trim: true },
    guestAddress: { type: String, trim: true },
    guestPincode: { type: String, trim: true },
    preferredDate: { type: String, trim: true },
    preferredTime: { type: String, trim: true },
    paymentStatus: {
      type: String,
      enum: ["UNPAID", "PENDING", "PARTIALLY_PAID", "PAID", "FAILED", "REFUND_PENDING", "REFUNDED"],
      default: "UNPAID",
      index: true
    },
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
        "READY_FOR_ASSIGNMENT",
        "PROVIDER_ASSIGNED",
        "PROVIDER_ACCEPTED",
        "PROVIDER_REJECTED",
        "VISIT_SCHEDULED",
        "ON_THE_WAY",
        "INSPECTION_SCHEDULED",
        "INSPECTION_COMPLETED",
        "QUOTATION_PENDING",
        "QUOTATION_SUBMITTED",
        "AWAITING_APPROVAL",
        "QUOTATION_APPROVED",
        "QUOTATION_REJECTED",
        "WORK_SCHEDULED",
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
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  },
  { timestamps: true }
);

bookingSchema.index({ status: 1, createdAt: -1 });
bookingSchema.index({ city: 1, serviceArea: 1, status: 1 });

export default mongoose.models.Booking || mongoose.model("Booking", bookingSchema);
