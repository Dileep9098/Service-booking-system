import mongoose from "mongoose";

const communicationLogSchema = new mongoose.Schema(
  {
    booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true, index: true },
    assignment: { type: mongoose.Schema.Types.ObjectId, ref: "BookingAssignment", index: true },
    provider: { type: mongoose.Schema.Types.ObjectId, ref: "ProviderProfile", required: true, index: true },
    channel: { type: String, enum: ["PHONE", "WHATSAPP", "APP"], required: true },
    direction: { type: String, enum: ["OUTBOUND", "INBOUND"], required: true },
    event: { type: String, required: true, trim: true },
    message: { type: String, trim: true, maxlength: 5000 },
    status: { type: String, trim: true },
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    language: { type: String, enum: ["hi", "en"] }
  },
  { timestamps: true }
);

communicationLogSchema.index({ booking: 1, createdAt: -1 });

export default mongoose.models.CommunicationLog ||
  mongoose.model("CommunicationLog", communicationLogSchema);
