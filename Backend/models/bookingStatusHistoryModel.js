import mongoose from "mongoose";

const bookingStatusHistorySchema = new mongoose.Schema(
  {
    booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true, index: true },
    fromStatus: { type: String },
    toStatus: { type: String, required: true },
    reason: { type: String, trim: true },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    metadata: { type: mongoose.Schema.Types.Mixed }
  },
  { timestamps: true, immutable: true }
);

bookingStatusHistorySchema.index({ booking: 1, createdAt: 1 });

export default mongoose.models.BookingStatusHistory ||
  mongoose.model("BookingStatusHistory", bookingStatusHistorySchema);
