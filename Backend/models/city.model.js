import mongoose from "mongoose";

const citySchema = new mongoose.Schema(
    {
        city: {
            type: String,
            trim: true,
            minlength: 2,
            maxlength: 100,
        },
        address: {
            type: String,
            trim: true,
            maxlength: 500,
            default: "",
        },
        status: {
            type: String,
            enum: ["ACTIVE", "INACTIVE"],
            default: "ACTIVE",
        },
    },
    { timestamps: true }
);

// citySchema.index({ city: 1 }, { unique: true });

const CustomerVisitCity =
    mongoose.models.CustomerVisitCity ||
    mongoose.model("CustomerVisitCity", citySchema);

export default CustomerVisitCity;