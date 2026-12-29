import mongoose from "mongoose";

const bookingAssignmentSchema = new mongoose.Schema(
  {
    booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true, index: true },
    provider: { type: mongoose.Schema.Types.ObjectId, ref: "ProviderProfile", required: true, index: true },
    status: {
      type: String,
      enum: ["SUGGESTED", "ASSIGNED", "ACCEPTED", "REJECTED", "REASSIGNED", "CANCELLED"],
      default: "ASSIGNED",
      index: true
    },
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    assignedAt: { type: Date, default: Date.now },
    providerRespondedAt: Date,
    responseReason: { type: String, trim: true },
    isFinal: { type: Boolean, default: false, index: true }
  },
  { timestamps: true }
);

bookingAssignmentSchema.index({ booking: 1, provider: 1, assignedAt: -1 });

export default mongoose.models.BookingAssignment ||
  mongoose.model("BookingAssignment", bookingAssignmentSchema);
