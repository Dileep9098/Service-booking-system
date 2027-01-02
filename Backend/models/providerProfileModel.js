import mongoose from "mongoose";

const providerProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    displayName: { type: String, required: true, trim: true },
    bio: { type: String, trim: true, maxlength: 1000 },
    experienceYears: { type: Number, min: 0, default: 0 },
    phone: { type: String, trim: true },
    whatsappNumber: { type: String, trim: true },
    phoneNumberVerified: { type: Boolean, default: false },
    preferredCommunication: {
      type: String,
      enum: ["PHONE", "WHATSAPP", "APP", "HYBRID"],
      default: "HYBRID"
    },
    preferredLanguage: {
      type: String,
      enum: ["hi", "en"],
      default: "hi"
    },
    supportedLanguages: {
      type: [String],
      enum: ["hi", "en"],
      default: ["hi", "en"]
    },
    languagePreference: { type: String, enum: ["hi", "en"] },
    appAccessEnabled: { type: Boolean, default: true },
    trainingStatus: {
      type: String,
      enum: ["NOT_STARTED", "SCHEDULED", "IN_PROGRESS", "COMPLETED"],
      default: "NOT_STARTED"
    },
    trainingDate: Date,
    tools: [{ type: String, trim: true }],
    references: [{ type: String, trim: true }],
    visitFeePaise: { type: Number, min: 0, default: 0 },
    labourRatePaise: { type: Number, min: 0, default: 0 },
    materialHandlingNotes: { type: String, trim: true },
    emergencyChargesPaise: { type: Number, min: 0, default: 0 },
    payoutCycle: {
      type: String,
      enum: ["DAILY", "WEEKLY", "FORTNIGHTLY", "MONTHLY"],
      default: "WEEKLY"
    },
    bankDetails: {
      accountHolderName: { type: String, trim: true },
      accountNumber: { type: String, trim: true },
      ifscCode: { type: String, trim: true },
      upiId: { type: String, trim: true }
    },
    verificationChecklist: {
      fullNameAndMobileVerified: { type: Boolean, default: false },
      identityDocumentViewed: { type: Boolean, default: false },
      identityDocumentConsent: { type: Boolean, default: false },
      categorySkillsChecked: { type: Boolean, default: false },
      experienceReferencesChecked: { type: Boolean, default: false },
      serviceAreaAvailabilityRecorded: { type: Boolean, default: false },
      pricingTermsAgreed: { type: Boolean, default: false },
      commissionPayoutTermsAgreed: { type: Boolean, default: false },
      cancellationComplaintReworkExplained: { type: Boolean, default: false },
      partnerAgreementConsentRecorded: { type: Boolean, default: false },
      trialWorkCompleted: { type: Boolean, default: false }
    },
    trialJobs: [{
      booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking" },
      completedAt: Date,
      punctualityRating: { type: Number, min: 1, max: 5 },
      behaviorRating: { type: Number, min: 1, max: 5 },
      workmanshipRating: { type: Number, min: 1, max: 5 },
      notes: { type: String, trim: true }
    }],
    categories: [{ type: mongoose.Schema.Types.ObjectId, ref: "ServiceCategory" }],
    services: [{ type: mongoose.Schema.Types.ObjectId, ref: "Service" }],
    serviceAreas: [{ type: mongoose.Schema.Types.ObjectId, ref: "ServiceArea" }],
    verificationStatus: {
      type: String,
      enum: ["PENDING", "VERIFIED", "REJECTED", "SUSPENDED"],
      default: "PENDING",
      index: true
    },
    verifiedAt: Date,
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    rejectionReason: { type: String, trim: true },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

providerProfileSchema.index({ verificationStatus: 1, isActive: 1 });

export default mongoose.models.ProviderProfile ||
  mongoose.model("ProviderProfile", providerProfileSchema);
