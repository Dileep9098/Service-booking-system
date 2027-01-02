import mongoose from "mongoose";

const bookingAssignmentSchema = new mongoose.Schema(
  {
    booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true, index: true },
    provider: { type: mongoose.Schema.Types.ObjectId, ref: "ProviderProfile", required: true, index: true },
    status: {
      type: String,
      enum: ["SUGGESTED", "ASSIGNED", "ACCEPTED", "REJECTED", "NO_RESPONSE", "REASSIGNED", "CANCELLED"],
      default: "ASSIGNED",
      index: true
    },
    communicationChannel: {
      type: String,
      enum: ["PHONE", "WHATSAPP", "APP"],
      default: "APP",
      index: true
    },
    sentAt: { type: Date, default: Date.now },
    respondedAt: Date,
    response: {
      type: String,
      enum: ["ACCEPTED", "REJECTED", "NO_RESPONSE"]
    },
    responseRecordedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    responseSource: {
      type: String,
      enum: ["PROVIDER_APP", "ADMIN_RECORDED", "WHATSAPP_WEBHOOK"]
    },
    rejectionReason: { type: String, trim: true, maxlength: 1000 },
    adminNotes: { type: String, trim: true, maxlength: 2000 },
    history: [{
      status: String,
      response: String,
      channel: String,
      source: String,
      notes: String,
      performedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      createdAt: { type: Date, default: Date.now }
    }],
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
