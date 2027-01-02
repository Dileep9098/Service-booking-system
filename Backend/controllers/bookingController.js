import Booking from "../models/bookingModel.js";
import BookingStatusHistory from "../models/bookingStatusHistoryModel.js";
import BookingAssignment from "../models/bookingAssignmentModel.js";
import CustomerProfile from "../models/customerProfileModel.js";
import Address from "../models/addressModel.js";
import Service from "../models/serviceModel.js";
import ProviderProfile from "../models/providerProfileModel.js";
import ProviderAvailability from "../models/providerAvailabilityModel.js";
import CommunicationLog from "../models/communicationLogModel.js";
import { calculateAdvancePaise } from "../utils/bookingFinance.js";
import { isSuperAdmin as isSuperAdminRole } from "../utils/roles.js";

const response = (res, status, success, message, data) =>
  res.status(status).json({ success, message, data });

const generateBookingNumber = () =>
  `SB${Date.now().toString().slice(-10)}${Math.floor(1000 + Math.random() * 9000)}`;

export const createPublicBooking = async (req, res) => {
  try {
    const { name, phone, address, pincode, serviceName, categoryName, description, preferredDate, preferredTime, bookingType, photoUrl } = req.body;
    if (!name || !phone || !address || !serviceName || !description) {
      return response(res, 400, false, "Name, phone, address, service and issue description are required");
    }

    const booking = await Booking.create({
      bookingNumber: generateBookingNumber(),
      source: "WEBSITE",
      bookingType: bookingType === "INSPECTION" ? "INSPECTION" : "DIRECT",
      guestName: name.trim(),
      guestPhone: phone.trim(),
      guestAddress: address.trim(),
      guestPincode: pincode?.trim() || "",
      description: description.trim(),
      preferredDate,
      preferredTime,
      preferredVisitAt: preferredDate ? new Date(`${preferredDate}T${preferredTime || "09:00"}:00`) : undefined,
      attachmentUrls: photoUrl?.trim() ? [photoUrl.trim()] : [],
      paymentStatus: "UNPAID",
      snapshot: {
        customerName: name.trim(),
        customerPhone: phone.trim(),
        addressLine: address.trim(),
        pincode: pincode?.trim() || "000000",
        serviceName: serviceName.trim(),
        categoryName: categoryName?.trim()
      }
    });

    await BookingStatusHistory.create({
      booking: booking._id,
      toStatus: booking.status,
      reason: "Customer submitted a public booking request",
      metadata: { source: "PUBLIC_WEBSITE", bookingType: booking.bookingType }
    });

    return response(res, 201, true, "Booking request submitted", booking);
  } catch (error) {
    return response(res, 400, false, error.message);
  }
};

export const trackPublicBooking = async (req, res) => {
  try {
    const bookingNumber = String(req.query.bookingNumber || "").trim().toUpperCase();
    const phone = String(req.query.phone || "").replace(/\D/g, "").trim();
    if (!bookingNumber || !phone) {
      return response(res, 400, false, "Booking ID and mobile number are required");
    }

    const booking = await Booking.findOne({ bookingNumber })
      .populate("service", "name slug")
      .lean();
    if (!booking) return response(res, 404, false, "Booking not found");

    const bookingPhone = String(booking.guestPhone || booking.snapshot?.customerPhone || "").replace(/\D/g, "");
    if (bookingPhone !== phone) return response(res, 404, false, "Booking details do not match");

    const history = await BookingStatusHistory.find({ booking: booking._id })
      .sort({ createdAt: -1 })
      .select("fromStatus toStatus reason createdAt")
      .lean();

    return response(res, 200, true, "Booking status fetched", {
      booking: {
        bookingNumber: booking.bookingNumber,
        bookingType: booking.bookingType,
        status: booking.status,
        paymentStatus: booking.paymentStatus,
        serviceName: booking.snapshot?.serviceName || booking.service?.name,
        preferredVisitAt: booking.preferredVisitAt,
        preferredDate: booking.preferredDate,
        preferredTime: booking.preferredTime,
        createdAt: booking.createdAt
      },
      history
    });
  } catch (error) {
    return response(res, 400, false, error.message);
  }
};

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
    if (!provider.appAccessEnabled && req.body.communicationChannel === "APP") {
      return response(res, 400, false, "Provider app access is not enabled");
    }
    if (booking.serviceArea && !provider.serviceAreas?.some((area) => String(area) === String(booking.serviceArea))) {
      return response(res, 400, false, "Provider does not serve this booking area");
    }
    if (booking.service) {
      const service = await Service.findById(booking.service).populate("category");
      if (provider.categories?.length && service?.category &&
          !provider.categories.some((category) => String(category) === String(service.category._id))) {
        return response(res, 400, false, "Provider does not support this service category");
      }
    }
    const availability = await ProviderAvailability.findOne({ provider: provider._id });
    if (availability && !availability.isAvailableForAssignment) {
      return response(res, 400, false, "Provider is currently unavailable");
    }
    const activeAccepted = await BookingAssignment.findOne({
      booking: booking._id,
      status: "ACCEPTED",
      isFinal: true
    });
    if (activeAccepted) return response(res, 409, false, "This booking already has an accepted provider");
    const channel = ["PHONE", "WHATSAPP", "APP"].includes(req.body.communicationChannel)
      ? req.body.communicationChannel
      : "APP";

    await BookingAssignment.updateMany(
      { booking: booking._id, isFinal: true },
      { isFinal: false, status: "REASSIGNED" }
    );
    const assignment = await BookingAssignment.create({
      booking: booking._id,
      provider: provider._id,
      status: "ASSIGNED",
      communicationChannel: channel,
      sentAt: new Date(),
      responseSource: channel === "APP" ? "PROVIDER_APP" : "ADMIN_RECORDED",
      assignedBy: req.user._id,
      isFinal: true
    });
    await CommunicationLog.create({
      booking: booking._id,
      assignment: assignment._id,
      provider: provider._id,
      channel,
      direction: "OUTBOUND",
      event: "ASSIGNMENT_SENT",
      status: "ASSIGNED",
      performedBy: req.user._id,
      language: provider.preferredLanguage || "en"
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
  const isAdmin = roleName === "admin" || isSuperAdminRole(req.user.role);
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
  const baseFilter = {
    verificationStatus: "VERIFIED",
    isActive: true,
    appAccessEnabled: { $ne: false }
  };
  if (booking.serviceArea) baseFilter.serviceAreas = booking.serviceArea;

  let providers = await ProviderProfile.find(baseFilter)
    .populate("user", "name phone")
    .populate("services", "name slug category")
    .populate("categories", "name slug")
    .sort({ experienceYears: -1 });
  if (booking.service) {
    const service = await Service.findById(booking.service).populate("category");
    if (service?.category) {
      providers = providers.filter((provider) =>
        !provider.categories?.length ||
        provider.categories.some((category) => String(category._id || category) === String(service.category._id))
      );
    }
  }
  const availability = await ProviderAvailability.find({
    provider: { $in: providers.map((provider) => provider._id) }
  }).lean();
  const unavailableIds = new Set(
    availability.filter((item) => item.isAvailableForAssignment === false).map((item) => String(item.provider))
  );
  providers = providers.filter((provider) => !unavailableIds.has(String(provider._id)));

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
    if (assignment.status === "ACCEPTED") {
      return response(res, 409, false, "Assignment is already accepted");
    }

    assignment.status = req.body.status;
    assignment.response = req.body.status;
    assignment.respondedAt = new Date();
    assignment.providerRespondedAt = assignment.respondedAt;
    assignment.rejectionReason = req.body.status === "REJECTED" ? req.body.reason : "";
    assignment.responseReason = req.body.reason;
    assignment.responseRecordedBy = req.user._id;
    assignment.responseSource = "PROVIDER_APP";
    assignment.history = [
      ...(assignment.history || []),
      {
        status: req.body.status,
        response: req.body.status,
        channel: "APP",
        source: "PROVIDER_APP",
        notes: req.body.reason || "",
        performedBy: req.user._id,
        createdAt: new Date()
      }
    ];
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
    await CommunicationLog.create({
      booking: booking._id,
      assignment: assignment._id,
      provider: provider._id,
      channel: "APP",
      direction: "INBOUND",
      event: req.body.status === "ACCEPTED" ? "PROVIDER_ACCEPTED" : "PROVIDER_REJECTED",
      message: req.body.reason || "",
      status: req.body.status,
      performedBy: req.user._id,
      language: provider.preferredLanguage || "en"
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

const buildCommunicationMessage = (booking, provider, language) => {
  const providerName = provider.displayName || provider.user?.name || "Provider";
  const city = booking.city?.name || booking.snapshot?.city || "";
  const customerName = booking.snapshot?.customerName || "Customer";
  const address = booking.snapshot?.addressLine || booking.guestAddress || "";
  const serviceName = booking.snapshot?.serviceName || booking.service?.name || "Service";
  if (language === "hi") {
    return `नमस्ते ${providerName} जी!\n\nआपके लिए ${city ? `${city} में ` : ""}एक नई ${serviceName} की बुकिंग आई है।\n\nग्राहक: ${customerName}\nस्थान: ${address}\nसेवा: ${serviceName}\n\nक्या आप यह काम स्वीकार कर सकते हैं?\n\nकृपया जवाब दें:\n1. हाँ, काम स्वीकार है।\n2. नहीं, अभी उपलब्ध नहीं हूँ।`;
  }
  return `Hello ${providerName},\n\nA new ${serviceName} booking is available${city ? ` in ${city}` : ""}.\n\nCustomer: ${customerName}\nLocation: ${address}\n\nPlease confirm whether you can accept this assignment.`;
};

export const getBookingCommunication = async (req, res) => {
  try {
    const logs = await CommunicationLog.find({ booking: req.params.id })
      .populate("provider", "displayName phone whatsappNumber preferredLanguage")
      .populate("performedBy", "name")
      .sort({ createdAt: -1 });
    const assignments = await BookingAssignment.find({ booking: req.params.id })
      .populate("provider")
      .populate("responseRecordedBy", "name")
      .sort({ assignedAt: -1 });
    return response(res, 200, true, "Communication history fetched", { logs, assignments });
  } catch (error) {
    return response(res, 400, false, error.message);
  }
};

export const previewAssignmentCommunication = async (req, res) => {
  try {
    const assignment = await BookingAssignment.findById(req.params.assignmentId).populate("provider");
    if (!assignment) return response(res, 404, false, "Assignment not found");
    if (String(assignment.booking) !== String(req.params.id)) {
      return response(res, 403, false, "Assignment does not belong to this booking");
    }
    const booking = await Booking.findById(req.params.id)
      .populate("city", "name")
      .populate("service", "name");
    if (!booking) return response(res, 404, false, "Booking not found");
    const provider = await ProviderProfile.findById(assignment.provider._id).populate("user", "name");
    const language = ["hi", "en"].includes(req.query.language)
      ? req.query.language
      : (provider.preferredLanguage || "hi");
    const message = buildCommunicationMessage(booking, provider, language);
    return response(res, 200, true, "Communication preview generated", {
      language,
      providerName: provider.displayName || provider.user?.name || "Provider",
      whatsappNumber: provider.whatsappNumber || provider.phone || provider.user?.phone || "",
      phoneNumber: provider.phone || provider.user?.phone || "",
      message
    });
  } catch (error) {
    return response(res, 400, false, error.message);
  }
};

export const recordAssignmentResponse = async (req, res) => {
  try {
    const allowedResponses = ["ACCEPTED", "REJECTED", "NO_RESPONSE"];
    const responseValue = req.body.response;
    if (!allowedResponses.includes(responseValue)) {
      return response(res, 400, false, "Response must be ACCEPTED, REJECTED or NO_RESPONSE");
    }
    const assignment = await BookingAssignment.findById(req.params.assignmentId);
    if (!assignment) return response(res, 404, false, "Assignment not found");
    if (String(assignment.booking) !== String(req.params.id)) {
      return response(res, 403, false, "Assignment does not belong to this booking");
    }
    if (responseValue === "ACCEPTED") {
      const accepted = await BookingAssignment.findOne({
        booking: assignment.booking,
        status: "ACCEPTED",
        isFinal: true,
        _id: { $ne: assignment._id }
      });
      if (accepted) return response(res, 409, false, "Another provider has already accepted this booking");
    }
    const now = new Date();
    assignment.status = responseValue;
    assignment.response = responseValue;
    assignment.respondedAt = now;
    assignment.providerRespondedAt = now;
    assignment.responseRecordedBy = req.user._id;
    assignment.responseSource = "ADMIN_RECORDED";
    assignment.rejectionReason = responseValue === "REJECTED" ? (req.body.rejectionReason || "") : "";
    assignment.adminNotes = req.body.adminNotes || "";
    assignment.history = [
      ...(assignment.history || []),
      {
        status: responseValue,
        response: responseValue,
        channel: assignment.communicationChannel,
        source: "ADMIN_RECORDED",
        notes: req.body.adminNotes || req.body.rejectionReason || "",
        performedBy: req.user._id,
        createdAt: now
      }
    ];
    await assignment.save();

    const booking = await Booking.findById(assignment.booking);
    if (!booking) return response(res, 404, false, "Booking not found");
    const oldStatus = booking.status;
    if (responseValue === "ACCEPTED") booking.status = "PROVIDER_ACCEPTED";
    if (responseValue === "REJECTED") booking.status = "PROVIDER_REJECTED";
    await booking.save();
    await BookingStatusHistory.create({
      booking: booking._id,
      fromStatus: oldStatus,
      toStatus: booking.status,
      reason: req.body.rejectionReason || req.body.adminNotes,
      changedBy: req.user._id,
      metadata: { providerId: assignment.provider, responseSource: "ADMIN_RECORDED" }
    });
    await CommunicationLog.create({
      booking: booking._id,
      assignment: assignment._id,
      provider: assignment.provider,
      channel: assignment.communicationChannel,
      direction: "INBOUND",
      event: `RESPONSE_RECORDED_${responseValue}`,
      message: req.body.adminNotes || req.body.rejectionReason || "",
      status: responseValue,
      performedBy: req.user._id
    });
    return response(res, 200, true, "Provider response recorded", assignment);
  } catch (error) {
    return response(res, 400, false, error.message);
  }
};

export const logWhatsAppInitiated = async (req, res) => {
  try {
    const assignment = await BookingAssignment.findById(req.params.assignmentId);
    if (!assignment) return response(res, 404, false, "Assignment not found");
    await CommunicationLog.create({
      booking: assignment.booking,
      assignment: assignment._id,
      provider: assignment.provider,
      channel: "WHATSAPP",
      direction: "OUTBOUND",
      event: "WHATSAPP_OPENED",
      message: req.body.message || "",
      status: "ASSIGNED",
      performedBy: req.user._id,
      language: ["hi", "en"].includes(req.body.language) ? req.body.language : undefined
    });
    assignment.sentAt = new Date();
    await assignment.save();
    return response(res, 200, true, "WhatsApp communication logged", assignment);
  } catch (error) {
    return response(res, 400, false, error.message);
  }
};
