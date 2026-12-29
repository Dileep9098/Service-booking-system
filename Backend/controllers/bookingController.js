import Booking from "../models/bookingModel.js";
import BookingStatusHistory from "../models/bookingStatusHistoryModel.js";
import BookingAssignment from "../models/bookingAssignmentModel.js";
import CustomerProfile from "../models/customerProfileModel.js";
import Address from "../models/addressModel.js";
import Service from "../models/serviceModel.js";
import ProviderProfile from "../models/providerProfileModel.js";
import { calculateAdvancePaise } from "../utils/bookingFinance.js";

const response = (res, status, success, message, data) =>
  res.status(status).json({ success, message, data });

const generateBookingNumber = () =>
  `SB${Date.now().toString().slice(-10)}${Math.floor(1000 + Math.random() * 9000)}`;

export const createBooking = async (req, res) => {
  try {
    const customer = await CustomerProfile.findOne({ user: req.user._id });
    if (!customer) return response(res, 404, false, "Customer profile not found");

    const address = await Address.findOne({ _id: req.body.addressId, customer: customer._id })
      .populate("city")
      .populate("serviceArea");
    if (!address) return response(res, 404, false, "Address not found");

    const service = await Service.findById(req.body.serviceId).populate("category");
    if (!service) return response(res, 404, false, "Service not found");

    const initialEstimatePaise = Number.isInteger(service.initialEstimatePaise)
      ? service.initialEstimatePaise
      : undefined;
    if (initialEstimatePaise !== undefined) {
      calculateAdvancePaise({
        initialEstimatePaise,
        advancePercentage: service.advancePercentage
      });
    }

    const booking = await Booking.create({
      bookingNumber: generateBookingNumber(),
      source: "WEBSITE",
      customer: customer._id,
      address: address._id,
      city: address.city._id,
      serviceArea: address.serviceArea._id,
      service: service._id,
      description: req.body.description,
      preferredVisitAt: req.body.preferredVisitAt,
      attachmentUrls: req.body.attachmentUrls || [],
      snapshot: {
        customerName: req.user.name,
        customerPhone: req.user.phone,
        addressLine: address.addressLine,
        landmark: address.landmark,
        pincode: address.pincode,
        serviceName: service.name,
        categoryName: service.category?.name,
        initialEstimatePaise,
        pricingModel: service.pricingModel,
        advancePercentage: service.advancePercentage
      },
      createdBy: req.user._id
    });

    await BookingStatusHistory.create({
      booking: booking._id,
      toStatus: booking.status,
      changedBy: req.user._id
    });

    return response(res, 201, true, "Booking created", booking);
  } catch (error) {
    return response(res, 400, false, error.message);
  }
};

export const getMyBookings = async (req, res) => {
  const customer = await CustomerProfile.findOne({ user: req.user._id });
  if (!customer) return response(res, 404, false, "Customer profile not found");
  const bookings = await Booking.find({ customer: customer._id })
    .populate("service", "name slug pricingModel")
    .sort({ createdAt: -1 });
  return response(res, 200, true, "Bookings fetched", bookings);
};

export const updateBookingStatus = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return response(res, 404, false, "Booking not found");
    const oldStatus = booking.status;
    booking.status = req.body.status;
    if (req.body.rejectionReason) booking.rejectionReason = req.body.rejectionReason;
    await booking.save();
    await BookingStatusHistory.create({
      booking: booking._id,
      fromStatus: oldStatus,
      toStatus: booking.status,
      reason: req.body.reason,
      changedBy: req.user._id
    });
    return response(res, 200, true, "Booking status updated", booking);
  } catch (error) {
    return response(res, 400, false, error.message);
  }
};

export const assignProvider = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return response(res, 404, false, "Booking not found");
    const provider = await ProviderProfile.findById(req.body.providerId);
    if (!provider) return response(res, 404, false, "Provider not found");
    if (provider.verificationStatus !== "VERIFIED" || !provider.isActive) {
      return response(res, 400, false, "Provider is not active and verified");
    }

    await BookingAssignment.updateMany(
      { booking: booking._id, isFinal: true },
      { isFinal: false, status: "REASSIGNED" }
    );
    const assignment = await BookingAssignment.create({
      booking: booking._id,
      provider: provider._id,
      status: "ASSIGNED",
      assignedBy: req.user._id,
      isFinal: true
    });
    const oldStatus = booking.status;
    booking.status = "PROVIDER_ASSIGNED";
    await booking.save();
    await BookingStatusHistory.create({
      booking: booking._id,
      fromStatus: oldStatus,
      toStatus: booking.status,
      changedBy: req.user._id,
      metadata: { providerId: provider._id }
    });
    return response(res, 201, true, "Provider assigned", assignment);
  } catch (error) {
    return response(res, 400, false, error.message);
  }
};

export const getAllBookings = async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.city) filter.city = req.query.city;
  if (req.query.serviceArea) filter.serviceArea = req.query.serviceArea;

  const bookings = await Booking.find(filter)
    .populate("customer", "user isActive")
    .populate("service", "name slug pricingModel")
    .populate("city", "name slug")
    .populate("serviceArea", "name slug")
    .sort({ createdAt: -1 });
  return response(res, 200, true, "Bookings fetched", bookings);
};

export const getBookingById = async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate("customer")
    .populate("address")
    .populate("service")
    .populate("city", "name slug")
    .populate("serviceArea", "name slug");
  if (!booking) return response(res, 404, false, "Booking not found");

  const roleName = req.user.role?.name?.toLowerCase();
  const isAdmin = roleName === "admin" || roleName === "super admin" || req.user.role?.isAdmin;
  if (!isAdmin) {
    const customer = await CustomerProfile.findOne({ user: req.user._id });
    const provider = await ProviderProfile.findOne({ user: req.user._id });
    const ownsCustomerBooking = customer && String(booking.customer?._id) === String(customer._id);
    let ownsProviderAssignment = false;
    if (provider) {
      const assignment = await BookingAssignment.findOne({
        booking: booking._id,
        provider: provider._id,
        isFinal: true
      });
      ownsProviderAssignment = Boolean(assignment);
    }
    if (!ownsCustomerBooking && !ownsProviderAssignment) {
      return response(res, 403, false, "Not authorized to view this booking");
    }
  }

  const history = await BookingStatusHistory.find({ booking: booking._id })
    .sort({ createdAt: 1 });
  const assignment = await BookingAssignment.find({ booking: booking._id })
    .populate("provider")
    .sort({ assignedAt: -1 });
  return response(res, 200, true, "Booking details fetched", { booking, history, assignment });
};

export const suggestProviders = async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return response(res, 404, false, "Booking not found");

  const providers = await ProviderProfile.find({
    verificationStatus: "VERIFIED",
    isActive: true,
    serviceAreas: booking.serviceArea
  })
    .populate("user", "name phone")
    .populate("services", "name slug")
    .sort({ experienceYears: -1 });

  return response(res, 200, true, "Provider suggestions fetched", providers);
};

export const respondToAssignment = async (req, res) => {
  try {
    const provider = await ProviderProfile.findOne({ user: req.user._id });
    if (!provider) return response(res, 404, false, "Provider profile not found");
    if (!["ACCEPTED", "REJECTED"].includes(req.body.status)) {
      return response(res, 400, false, "Status must be ACCEPTED or REJECTED");
    }

    const assignment = await BookingAssignment.findOne({
      booking: req.params.id,
      provider: provider._id,
      isFinal: true
    });
    if (!assignment) return response(res, 404, false, "Final assignment not found");

    assignment.status = req.body.status;
    assignment.providerRespondedAt = new Date();
    assignment.responseReason = req.body.reason;
    await assignment.save();

    const booking = await Booking.findById(req.params.id);
    if (!booking) return response(res, 404, false, "Booking not found");
    const oldStatus = booking.status;
    booking.status = req.body.status === "ACCEPTED"
      ? "PROVIDER_ACCEPTED"
      : "PROVIDER_REJECTED";
    await booking.save();

    await BookingStatusHistory.create({
      booking: booking._id,
      fromStatus: oldStatus,
      toStatus: booking.status,
      reason: req.body.reason,
      changedBy: req.user._id,
      metadata: { providerId: provider._id }
    });

    return response(res, 200, true, "Assignment response saved", assignment);
  } catch (error) {
    return response(res, 400, false, error.message);
  }
};

export const getProviderAssignments = async (req, res) => {
  const provider = await ProviderProfile.findOne({ user: req.user._id });
  if (!provider) return response(res, 404, false, "Provider profile not found");

  const assignments = await BookingAssignment.find({ provider: provider._id })
    .populate({
      path: "booking",
      populate: [
        { path: "customer", select: "user" },
        { path: "service", select: "name slug pricingModel" },
        { path: "address", select: "addressLine landmark pincode" }
      ]
    })
    .sort({ assignedAt: -1 });
  return response(res, 200, true, "Assignments fetched", assignments);
};
