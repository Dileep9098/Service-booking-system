import slugify from "slugify";
import City from "../models/cityModel.js";
import ServiceArea from "../models/serviceAreaModel.js";
import ServiceCategory from "../models/serviceCategoryModel.js";
import Service from "../models/serviceModel.js";
import ProviderProfile from "../models/providerProfileModel.js";
import CustomerProfile from "../models/customerProfileModel.js";
import Address from "../models/addressModel.js";
import ProviderDocument from "../models/providerDocumentModel.js";
import ProviderAvailability from "../models/providerAvailabilityModel.js";
import Booking from "../models/bookingModel.js";
import User from "../models/userModel.js";
import Role from "../models/roleModel.js";
import { v2 as cloudinary } from "cloudinary";

const asyncResponse = (res, status, success, message, data) =>
  res.status(status).json({ success, message, data });

export const createCity = async (req, res) => {
  try {
    const city = await City.create({
      ...req.body,
      slug: req.body.slug || slugify(req.body.name, { lower: true, strict: true })
    });
    asyncResponse(res, 201, true, "City created", city);
  } catch (error) {
    asyncResponse(res, error.code === 11000 ? 409 : 400, false, error.message);
  }
};

export const getCities = async (req, res) => {
  const cities = await City.find({ isActive: true }).sort({ name: 1 });
  asyncResponse(res, 200, true, "Cities fetched", cities);
};

export const createServiceArea = async (req, res) => {
  try {
    const area = await ServiceArea.create({
      ...req.body,
      slug: req.body.slug || slugify(req.body.name, { lower: true, strict: true })
    });
    asyncResponse(res, 201, true, "Service area created", area);
  } catch (error) {
    asyncResponse(res, error.code === 11000 ? 409 : 400, false, error.message);
  }
};

export const getServiceAreas = async (req, res) => {
  const filter = { isActive: true };
  if (req.query.city) filter.city = req.query.city;
  const areas = await ServiceArea.find(filter).populate("city", "name slug").sort({ name: 1 });
  asyncResponse(res, 200, true, "Service areas fetched", areas);
};

export const createServiceCategory = async (req, res) => {
  try {
    const category = await ServiceCategory.create({
      ...req.body,
      slug: req.body.slug || slugify(req.body.name, { lower: true, strict: true })
    });
    asyncResponse(res, 201, true, "Service category created", category);
  } catch (error) {
    asyncResponse(res, error.code === 11000 ? 409 : 400, false, error.message);
  }
};

export const getServiceCategories = async (req, res) => {
  const categories = await ServiceCategory.find({ isActive: true }).sort({ sortOrder: 1, name: 1 });
  asyncResponse(res, 200, true, "Service categories fetched", categories);
};

export const updateServiceCategory = async (req, res) => {
  try {
    const update = { ...req.body };
    if (req.body.name) {
      update.slug = req.body.slug || slugify(req.body.name, { lower: true, strict: true });
    }
    const category = await ServiceCategory.findByIdAndUpdate(
      req.params.id,
      update,
      { new: true, runValidators: true }
    );
    if (!category) return asyncResponse(res, 404, false, "Category not found");
    asyncResponse(res, 200, true, "Category updated", category);
  } catch (error) {
    asyncResponse(res, error.code === 11000 ? 409 : 400, false, error.message);
  }
};

export const deleteServiceCategory = async (req, res) => {
  try {
    const serviceCount = await Service.countDocuments({ category: req.params.id });
    if (serviceCount > 0) {
      return asyncResponse(
        res,
        409,
        false,
        "This category cannot be deleted because services are linked to it."
      );
    }
    const category = await ServiceCategory.findByIdAndDelete(req.params.id);
    if (!category) return asyncResponse(res, 404, false, "Category not found");
    asyncResponse(res, 200, true, "Category deleted");
  } catch (error) {
    asyncResponse(res, 400, false, error.message);
  }
};

export const createService = async (req, res) => {
  try {
    if (!req.body.category) return asyncResponse(res, 400, false, "Category is required");
    const category = await ServiceCategory.findById(req.body.category);
    if (!category) return asyncResponse(res, 404, false, "Selected category not found");
    const service = await Service.create({
      ...req.body,
      slug: req.body.slug || slugify(req.body.name, { lower: true, strict: true })
    });
    asyncResponse(res, 201, true, "Service created", service);
  } catch (error) {
    asyncResponse(res, error.code === 11000 ? 409 : 400, false, error.message);
  }
};

export const updateService = async (req, res) => {
  try {
    const update = { ...req.body };
    if (update.category) {
      const category = await ServiceCategory.findById(update.category);
      if (!category) return asyncResponse(res, 404, false, "Selected category not found");
    }
    if (req.body.name) {
      update.slug = req.body.slug || slugify(req.body.name, { lower: true, strict: true });
    }
    const service = await Service.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true
    }).populate("category", "name slug");
    if (!service) return asyncResponse(res, 404, false, "Service not found");
    asyncResponse(res, 200, true, "Service updated", service);
  } catch (error) {
    asyncResponse(res, error.code === 11000 ? 409 : 400, false, error.message);
  }
};

export const deleteService = async (req, res) => {
  try {
    const [providerCount, bookingCount] = await Promise.all([
      ProviderProfile.countDocuments({ services: req.params.id }),
      Booking.countDocuments({ service: req.params.id })
    ]);
    if (providerCount > 0 || bookingCount > 0) {
      return asyncResponse(
        res,
        409,
        false,
        "This service cannot be deleted because providers or bookings are using it. Deactivate it instead."
      );
    }
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) return asyncResponse(res, 404, false, "Service not found");
    asyncResponse(res, 200, true, "Service deleted");
  } catch (error) {
    asyncResponse(res, 400, false, error.message);
  }
};

export const toggleServiceStatus = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return asyncResponse(res, 404, false, "Service not found");
    service.isActive = req.body.isActive !== undefined ? Boolean(req.body.isActive) : !service.isActive;
    await service.save();
    asyncResponse(res, 200, true, "Service status updated", service);
  } catch (error) {
    asyncResponse(res, 400, false, error.message);
  }
};

export const getServices = async (req, res) => {
  const filter = { isActive: true };
  if (req.query.category) filter.category = req.query.category;
  const services = await Service.find(filter).populate("category", "name slug").sort({ name: 1 });
  asyncResponse(res, 200, true, "Services fetched", services);
};

export const createOrUpdateProviderProfile = async (req, res) => {
  try {
    const providerRole = await Role.findById(req.user.role?._id || req.user.role);
    const normalizedRole = String(providerRole?.name || "").toLowerCase();
    if (!["provider", "service provider"].includes(normalizedRole) && normalizedRole !== "super admin") {
      return asyncResponse(res, 403, false, "Provider role required");
    }
    const allowedFields = [
      "displayName", "bio", "experienceYears", "phone", "tools", "references",
      "categories", "services", "serviceAreas", "visitFeePaise",
      "labourRatePaise", "materialHandlingNotes", "emergencyChargesPaise",
      "payoutCycle", "whatsappNumber", "phoneNumberVerified",
      "preferredCommunication", "preferredLanguage", "supportedLanguages",
      "languagePreference", "appAccessEnabled", "trainingStatus", "trainingDate"
    ];
    const update = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) update[field] = req.body[field];
    });
    const profile = await ProviderProfile.findOneAndUpdate(
      { user: req.user._id },
      { ...update, user: req.user._id },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    asyncResponse(res, 200, true, "Provider profile saved", profile);
  } catch (error) {
    asyncResponse(res, 400, false, error.message);
  }
};

export const createProviderByAdmin = async (req, res) => {
  try {
    const { name, email, phone, password, displayName, experienceYears, bio, categoryIds, serviceIds, serviceAreaIds } = req.body;
    if (!name || !email || !password) {
      return asyncResponse(res, 400, false, "Name, email and password are required");
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    if (await User.findOne({ email: normalizedEmail })) {
      return asyncResponse(res, 409, false, "A user with this email already exists");
    }
    const [categoryCount, serviceCount, areaCount] = await Promise.all([
      categoryIds?.length ? ServiceCategory.countDocuments({ _id: { $in: categoryIds } }) : Promise.resolve(0),
      serviceIds?.length ? Service.countDocuments({ _id: { $in: serviceIds }, isActive: true }) : Promise.resolve(0),
      serviceAreaIds?.length ? ServiceArea.countDocuments({ _id: { $in: serviceAreaIds }, isActive: true }) : Promise.resolve(0)
    ]);
    if (categoryIds?.length && categoryCount !== categoryIds.length) {
      return asyncResponse(res, 400, false, "One or more selected categories are invalid");
    }
    if (serviceIds?.length && serviceCount !== serviceIds.length) {
      return asyncResponse(res, 400, false, "One or more selected services are invalid or inactive");
    }
    if (serviceAreaIds?.length && areaCount !== serviceAreaIds.length) {
      return asyncResponse(res, 400, false, "One or more selected service areas are invalid");
    }
    let providerRole = await Role.findOne({
      name: { $regex: /^provider$/i }
    });
    if (!providerRole) {
      providerRole = await Role.create({ name: "Provider", isActive: true });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone?.trim() || "",
      password,
      role: providerRole._id,
      status: "active",
      isVerified: true,
      isEmailVerified: true
    });

    const profile = await ProviderProfile.create({
      user: user._id,
      displayName: displayName?.trim() || name.trim(),
      bio: bio?.trim() || "",
      experienceYears: Number(experienceYears) || 0,
      categories: categoryIds || [],
      services: serviceIds || [],
      serviceAreas: serviceAreaIds || [],
      verificationStatus: "PENDING",
      isActive: true
    });

    await profile.populate([
      { path: "user", select: "name email phone" },
      { path: "categories", select: "name slug" },
      { path: "services", select: "name slug" },
      { path: "serviceAreas", select: "name slug" }
    ]);

    asyncResponse(res, 201, true, "Provider account and profile created", profile);
  } catch (error) {
    asyncResponse(res, 400, false, error.message);
  }
};

export const selfRegisterProvider = async (req, res) => {
  try {
    const { name, email, phone, password, displayName, experienceYears, bio, categoryIds, serviceIds, serviceAreaIds } = req.body;
    if (!name || !email || !phone || !password) {
      return asyncResponse(res, 400, false, "Name, email, mobile number and password are required");
    }
    if (!/^[6-9]\d{9}$/.test(String(phone).replace(/\D/g, ""))) {
      return asyncResponse(res, 400, false, "A valid 10-digit mobile number is required");
    }
    if (String(password).length < 6) {
      return asyncResponse(res, 400, false, "Password must be at least 6 characters");
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    if (await User.findOne({ email: normalizedEmail })) {
      return asyncResponse(res, 409, false, "A user with this email already exists");
    }

    const [categoryCount, serviceCount, areaCount] = await Promise.all([
      categoryIds?.length ? ServiceCategory.countDocuments({ _id: { $in: categoryIds } }) : Promise.resolve(0),
      serviceIds?.length ? Service.countDocuments({ _id: { $in: serviceIds }, isActive: true }) : Promise.resolve(0),
      serviceAreaIds?.length ? ServiceArea.countDocuments({ _id: { $in: serviceAreaIds }, isActive: true }) : Promise.resolve(0)
    ]);
    if (categoryIds?.length && categoryCount !== categoryIds.length) {
      return asyncResponse(res, 400, false, "One or more selected categories are invalid");
    }
    if (serviceIds?.length && serviceCount !== serviceIds.length) {
      return asyncResponse(res, 400, false, "One or more selected services are invalid or inactive");
    }
    if (serviceAreaIds?.length && areaCount !== serviceAreaIds.length) {
      return asyncResponse(res, 400, false, "One or more selected service areas are invalid");
    }

    let providerRole = await Role.findOne({ name: { $regex: /^provider$/i } });
    if (!providerRole) providerRole = await Role.create({ name: "Provider", isActive: true });

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: String(phone).replace(/\D/g, ""),
      password,
      role: providerRole._id,
      status: "active",
      isVerified: true,
      isEmailVerified: false
    });

    const profile = await ProviderProfile.create({
      user: user._id,
      displayName: displayName?.trim() || name.trim(),
      phone: String(phone).replace(/\D/g, ""),
      bio: bio?.trim() || "",
      experienceYears: Number(experienceYears) || 0,
      categories: Array.isArray(categoryIds) ? categoryIds : [],
      services: Array.isArray(serviceIds) ? serviceIds : [],
      serviceAreas: Array.isArray(serviceAreaIds) ? serviceAreaIds : [],
      verificationStatus: "PENDING",
      isActive: false
    });

    asyncResponse(res, 201, true, "Provider registration submitted for verification", {
      providerId: profile._id,
      userId: user._id,
      verificationStatus: profile.verificationStatus
    });
  } catch (error) {
    asyncResponse(res, 400, false, error.message);
  }
};

export const createOrUpdateCustomerProfile = async (req, res) => {
  try {
    const profile = await CustomerProfile.findOneAndUpdate(
      { user: req.user._id },
      { ...req.body, user: req.user._id },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    asyncResponse(res, 200, true, "Customer profile saved", profile);
  } catch (error) {
    asyncResponse(res, 400, false, error.message);
  }
};

export const createAddress = async (req, res) => {
  try {
    const customer = await CustomerProfile.findOne({ user: req.user._id });
    if (!customer) return asyncResponse(res, 404, false, "Customer profile not found");

    if (req.body.isDefault) {
      await Address.updateMany({ customer: customer._id }, { isDefault: false });
    }
    const address = await Address.create({ ...req.body, customer: customer._id });
    asyncResponse(res, 201, true, "Address created", address);
  } catch (error) {
    asyncResponse(res, 400, false, error.message);
  }
};

export const getMyAddresses = async (req, res) => {
  const customer = await CustomerProfile.findOne({ user: req.user._id });
  if (!customer) return asyncResponse(res, 404, false, "Customer profile not found");
  const addresses = await Address.find({ customer: customer._id })
    .populate("city", "name slug")
    .populate("serviceArea", "name slug");
  asyncResponse(res, 200, true, "Addresses fetched", addresses);
};

export const updateAddress = async (req, res) => {
  try {
    const customer = await CustomerProfile.findOne({ user: req.user._id });
    if (!customer) return asyncResponse(res, 404, false, "Customer profile not found");

    if (req.body.isDefault) {
      await Address.updateMany({ customer: customer._id }, { isDefault: false });
    }

    const address = await Address.findOneAndUpdate(
      { _id: req.params.id, customer: customer._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!address) return asyncResponse(res, 404, false, "Address not found");
    asyncResponse(res, 200, true, "Address updated", address);
  } catch (error) {
    asyncResponse(res, 400, false, error.message);
  }
};

export const deleteAddress = async (req, res) => {
  const customer = await CustomerProfile.findOne({ user: req.user._id });
  if (!customer) return asyncResponse(res, 404, false, "Customer profile not found");
  const address = await Address.findOneAndDelete({ _id: req.params.id, customer: customer._id });
  if (!address) return asyncResponse(res, 404, false, "Address not found");
  asyncResponse(res, 200, true, "Address deleted");
};

export const getMyProviderProfile = async (req, res) => {
  const profile = await ProviderProfile.findOne({ user: req.user._id })
    .populate("user", "name email phone")
    .populate("categories", "name slug")
    .populate("services", "name slug")
    .populate("serviceAreas", "name slug");
  if (!profile) return asyncResponse(res, 404, false, "Provider profile not found");
  asyncResponse(res, 200, true, "Provider profile fetched", profile);
};

export const getMyCustomerProfile = async (req, res) => {
  const profile = await CustomerProfile.findOne({ user: req.user._id });
  if (!profile) return asyncResponse(res, 404, false, "Customer profile not found");
  asyncResponse(res, 200, true, "Customer profile fetched", profile);
};

export const verifyProvider = async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;
    if (!["VERIFIED", "REJECTED", "SUSPENDED", "PENDING"].includes(status)) {
      return asyncResponse(res, 400, false, "Invalid verification status");
    }

    if (status === "VERIFIED") {
      const profile = await ProviderProfile.findById(req.params.id);
      if (!profile) return asyncResponse(res, 404, false, "Provider profile not found");
      const checklist = profile.verificationChecklist?.toObject?.() || profile.verificationChecklist || {};
      const checklistIncomplete = Object.values(checklist).some((value) => value !== true);
      if (checklistIncomplete) {
        return asyncResponse(res, 400, false, "Complete the provider verification checklist before activation");
      }
      const approvedDocumentCount = await ProviderDocument.countDocuments({
        provider: profile._id,
        reviewStatus: "APPROVED"
      });
      if (approvedDocumentCount === 0) {
        return asyncResponse(res, 400, false, "At least one approved provider document is required");
      }
    }

    const update = {
      verificationStatus: status,
      rejectionReason: status === "REJECTED" ? rejectionReason : undefined,
      verifiedBy: req.user._id,
      verifiedAt: status === "VERIFIED" ? new Date() : undefined,
      isActive: status === "VERIFIED"
    };

    const profile = await ProviderProfile.findByIdAndUpdate(
      req.params.id,
      update,
      { new: true, runValidators: true }
    );
    if (!profile) return asyncResponse(res, 404, false, "Provider profile not found");
    asyncResponse(res, 200, true, "Provider verification updated", profile);
  } catch (error) {
    asyncResponse(res, 400, false, error.message);
  }
};

export const updateProviderStatus = async (req, res) => {
  try {
    const update = {};
    if (req.body.isActive !== undefined) update.isActive = Boolean(req.body.isActive);
    if (req.body.verificationStatus) {
      if (!["PENDING", "VERIFIED", "REJECTED", "SUSPENDED"].includes(req.body.verificationStatus)) {
        return asyncResponse(res, 400, false, "Invalid provider verification status");
      }
      update.verificationStatus = req.body.verificationStatus;
      update.rejectionReason = req.body.verificationStatus === "REJECTED"
        ? req.body.rejectionReason || ""
        : undefined;
      if (req.body.verificationStatus === "VERIFIED") {
        update.verifiedAt = new Date();
        update.verifiedBy = req.user._id;
        update.isActive = true;
      }
    }
    const profile = await ProviderProfile.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true
    });
    if (!profile) return asyncResponse(res, 404, false, "Provider not found");
    asyncResponse(res, 200, true, "Provider status updated", profile);
  } catch (error) {
    asyncResponse(res, 400, false, error.message);
  }
};

export const getProviderProfiles = async (req, res) => {
  const filter = {};
  if (req.query.status) filter.verificationStatus = req.query.status;
  const profiles = await ProviderProfile.find(filter)
    .populate("user", "name email phone")
    .populate("categories", "name slug")
    .populate("services", "name slug")
    .sort({ createdAt: -1 });
  asyncResponse(res, 200, true, "Providers fetched", profiles);
};

export const upsertProviderAvailability = async (req, res) => {
  try {
    const provider = await ProviderProfile.findOne({ user: req.user._id });
    if (!provider) return asyncResponse(res, 404, false, "Provider profile not found");

    const workingDays = Array.isArray(req.body.workingDays) ? req.body.workingDays : [];
    if (workingDays.some((day) => !Number.isInteger(day) || day < 0 || day > 6)) {
      return asyncResponse(res, 400, false, "Working days must contain values from 0 to 6");
    }
    const timeSlots = Array.isArray(req.body.timeSlots) ? req.body.timeSlots : [];
    for (const slot of timeSlots) {
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(slot.startTime || "") ||
          !/^([01]\d|2[0-3]):[0-5]\d$/.test(slot.endTime || "") ||
          slot.endTime <= slot.startTime) {
        return asyncResponse(res, 400, false, "Each time slot must have a valid start and end time");
      }
    }

    const availability = await ProviderAvailability.findOneAndUpdate(
      { provider: provider._id },
      { ...req.body, provider: provider._id },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    asyncResponse(res, 200, true, "Provider availability saved", availability);
  } catch (error) {
    asyncResponse(res, 400, false, error.message);
  }
};

export const getMyProviderAvailability = async (req, res) => {
  const provider = await ProviderProfile.findOne({ user: req.user._id });
  if (!provider) return asyncResponse(res, 404, false, "Provider profile not found");
  const availability = await ProviderAvailability.findOne({ provider: provider._id });
  if (!availability) return asyncResponse(res, 404, false, "Availability not configured");
  asyncResponse(res, 200, true, "Availability fetched", availability);
};

export const createProviderDocument = async (req, res) => {
  try {
    const provider = await ProviderProfile.findOne({ user: req.user._id });
    if (!provider) return asyncResponse(res, 404, false, "Provider profile not found");
    const documentType = req.body.documentType;
    if (!["IDENTITY", "ADDRESS", "SKILL_CERTIFICATE", "BUSINESS_REGISTRATION", "OTHER"].includes(documentType)) {
      return asyncResponse(res, 400, false, "Invalid document type");
    }

    let fileUrl = req.body.fileUrl?.trim();
    let fileName = req.body.fileName?.trim();
    let mimeType = req.body.mimeType;
    let sizeBytes = req.body.sizeBytes ? Number(req.body.sizeBytes) : undefined;

    if (req.file) {
      if (!req.file.mimetype.startsWith("image/") &&
          req.file.mimetype !== "application/pdf") {
        return asyncResponse(res, 400, false, "Only images and PDF files are allowed");
      }
      if (req.file.size > 5 * 1024 * 1024) {
        return asyncResponse(res, 400, false, "Document size must be 5 MB or less");
      }
      const upload = await cloudinary.uploader.upload(
        `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`,
        { folder: "damoh-providers/documents", resource_type: "auto" }
      );
      fileUrl = upload.secure_url;
      fileName = req.file.originalname;
      mimeType = req.file.mimetype;
      sizeBytes = req.file.size;
    }

    if (!fileUrl) return asyncResponse(res, 400, false, "Document file is required");
    const document = await ProviderDocument.create({
      provider: provider._id,
      documentType,
      fileUrl,
      fileName,
      mimeType,
      sizeBytes,
      reviewStatus: "PENDING"
    });
    asyncResponse(res, 201, true, "Provider document created", document);
  } catch (error) {
    asyncResponse(res, 400, false, error.message);
  }
};

export const getMyProviderDocuments = async (req, res) => {
  const provider = await ProviderProfile.findOne({ user: req.user._id });
  if (!provider) return asyncResponse(res, 404, false, "Provider profile not found");
  const documents = await ProviderDocument.find({ provider: provider._id }).sort({ createdAt: -1 });
  asyncResponse(res, 200, true, "Provider documents fetched", documents);
};

export const getProviderDocumentsForAdmin = async (req, res) => {
  const profile = await ProviderProfile.findById(req.params.id);
  if (!profile) return asyncResponse(res, 404, false, "Provider profile not found");
  const documents = await ProviderDocument.find({ provider: profile._id })
    .populate("reviewedBy", "name email")
    .sort({ createdAt: -1 });
  asyncResponse(res, 200, true, "Provider documents fetched", documents);
};

export const reviewProviderDocument = async (req, res) => {
  try {
    const { reviewStatus, reviewReason } = req.body;
    if (!["APPROVED", "REJECTED"].includes(reviewStatus)) {
      return asyncResponse(res, 400, false, "Review status must be APPROVED or REJECTED");
    }
    if (reviewStatus === "REJECTED" && !String(reviewReason || "").trim()) {
      return asyncResponse(res, 400, false, "Rejection reason is required");
    }
    const document = await ProviderDocument.findByIdAndUpdate(
      req.params.documentId,
      {
        reviewStatus,
        reviewReason: String(reviewReason || "").trim(),
        reviewedBy: req.user._id,
        reviewedAt: new Date()
      },
      { new: true, runValidators: true }
    );
    if (!document) return asyncResponse(res, 404, false, "Document not found");
    asyncResponse(res, 200, true, "Provider document reviewed", document);
  } catch (error) {
    asyncResponse(res, 400, false, error.message);
  }
};

export const updateProviderVerificationChecklist = async (req, res) => {
  try {
    const profile = await ProviderProfile.findById(req.params.id);
    if (!profile) return asyncResponse(res, 404, false, "Provider profile not found");

    const current = profile.verificationChecklist || {};
    const updates = {};
    Object.keys(current.toObject ? current.toObject() : current).forEach((key) => {
      if (typeof req.body[key] === "boolean") updates[`verificationChecklist.${key}`] = req.body[key];
    });
    if (req.body.trialJob && typeof req.body.trialJob === "object") {
      profile.trialJobs.push(req.body.trialJob);
    }
    await ProviderProfile.findByIdAndUpdate(req.params.id, updates, { runValidators: true });
    await profile.save();
    const updated = await ProviderProfile.findById(req.params.id);
    asyncResponse(res, 200, true, "Provider verification checklist updated", updated);
  } catch (error) {
    asyncResponse(res, 400, false, error.message);
  }
};
