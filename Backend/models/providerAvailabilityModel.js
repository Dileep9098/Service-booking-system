import mongoose from "mongoose";

const timeSlotSchema = new mongoose.Schema(
  {
    startTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    endTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    isAvailable: { type: Boolean, default: true }
  },
  { _id: false }
);

timeSlotSchema.pre("validate", function () {
  if (this.endTime <= this.startTime) {
    throw new mongoose.Error.ValidationError("End time must be after start time");
  }
});

const providerAvailabilitySchema = new mongoose.Schema(
  {
    provider: { type: mongoose.Schema.Types.ObjectId, ref: "ProviderProfile", required: true, unique: true, index: true },
    workingDays: [{
      type: Number,
      min: 0,
      max: 6
    }],
    timeSlots: [timeSlotSchema],
    isAvailableForAssignment: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export default mongoose.models.ProviderAvailability ||
  mongoose.model("ProviderAvailability", providerAvailabilitySchema);
