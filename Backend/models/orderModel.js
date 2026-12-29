import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    item: { type: mongoose.Schema.Types.ObjectId, ref: "MenuItem" },
    name: { type: String, trim: true },
    quantity: { type: Number, min: 1, default: 1 },
    price: { type: Number, min: 0, default: 0 },
    subTotal: { type: Number, min: 0, default: 0 },
    taxAmount: { type: Number, min: 0, default: 0 },
    grandTotal: { type: Number, min: 0, default: 0 },
    variants: { type: mongoose.Schema.Types.Mixed, default: [] },
    addons: { type: mongoose.Schema.Types.Mixed, default: [] }
  },
  { _id: true }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    tokenBillNumber: { type: String, trim: true },
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: "Restaurent", required: true, index: true },
    table: { type: mongoose.Schema.Types.ObjectId, ref: "Table" },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    customer: { type: mongoose.Schema.Types.Mixed, default: {} },
    customerName: { type: String, trim: true },
    customerPhone: { type: String, trim: true },
    orderAccessToken: { type: String, index: true },
    orderType: {
      type: String,
      enum: ["DINE_IN", "TAKEAWAY", "ONLINE", "POS"],
      default: "DINE_IN"
    },
    orderStatus: {
      type: String,
      enum: [
        "PENDING",
        "CONFIRMED",
        "PREPARING",
        "READY",
        "OUT_FOR_DELIVERY",
        "DELIVERED",
        "COMPLETED",
        "CANCELLED"
      ],
      default: "PENDING",
      index: true
    },
    deliveryStatus: {
      type: String,
      enum: ["PENDING", "ASSIGNED", "PICKED_UP", "DELIVERED", "CANCELLED"],
      default: "PENDING"
    },
    deliveryPartner: { type: mongoose.Schema.Types.Mixed, default: null },
    deliveryOtpHash: { type: String, select: false },
    deliveryOtpEncrypted: { type: String, select: false },
    deliveryOtpExpiresAt: { type: Date, select: false },
    deliveryOtpAttempts: { type: Number, default: 0 },
    deliveryAddress: { type: mongoose.Schema.Types.Mixed, default: null },
    items: { type: [orderItemSchema], default: [] },
    subTotal: { type: Number, min: 0, default: 0 },
    taxAmount: { type: Number, min: 0, default: 0 },
    grandTotal: { type: Number, min: 0, default: 0 },
    totalAmount: { type: Number, min: 0, default: 0 },
    preparationTime: { type: Number, min: 0, default: 0 },
    paymentStatus: {
      type: String,
      enum: ["PENDING", "PAID", "FAILED", "REFUNDED"],
      default: "PENDING"
    },
    cancelledAt: Date,
    deliveredAt: Date
  },
  { timestamps: true }
);

orderSchema.index({ restaurant: 1, orderStatus: 1, createdAt: -1 });
orderSchema.index({ user: 1, createdAt: -1 });

export default mongoose.models.Order || mongoose.model("Order", orderSchema);
