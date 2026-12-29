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

export const createService = async (req, res) => {
  try {
    const service = await Service.create({
      ...req.body,
      slug: req.body.slug || slugify(req.body.name, { lower: true, strict: true })
    });
    asyncResponse(res, 201, true, "Service created", service);
  } catch (error) {
    asyncResponse(res, error.code === 11000 ? 409 : 400, false, error.message);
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
    const profile = await ProviderProfile.findOneAndUpdate(
      { user: req.user._id },
      { ...req.body, user: req.user._id },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    asyncResponse(res, 200, true, "Provider profile saved", profile);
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
  const profile = await ProviderProfile.findOne({ user: req.user._id });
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

    const update = {
      verificationStatus: status,
      rejectionReason: status === "REJECTED" ? rejectionReason : undefined,
      verifiedBy: req.user._id,
      verifiedAt: status === "VERIFIED" ? new Date() : undefined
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
    const document = await ProviderDocument.create({ ...req.body, provider: provider._id });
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
