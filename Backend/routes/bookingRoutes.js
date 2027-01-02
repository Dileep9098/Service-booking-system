import express from "express";
import auth from "../middleware/auth.js";
import checkPermission from "../middleware/checkPermission.js";
import {
  assignProvider,
  createBooking,
  getMyBookings,
  updateBookingStatus,
  getAllBookings,
  getBookingById,
  suggestProviders,
  respondToAssignment,
  getProviderAssignments,
  createPublicBooking,
  trackPublicBooking,
  getBookingCommunication,
  previewAssignmentCommunication,
  recordAssignmentResponse,
  logWhatsAppInitiated
} from "../controllers/bookingController.js";

const router = express.Router();

router.post("/public-bookings", createPublicBooking);
router.get("/public-bookings/track", trackPublicBooking);
router.post("/bookings", auth, createBooking);
router.get("/bookings/my", auth, getMyBookings);
router.get("/bookings", auth, checkPermission("bookings.manage"), getAllBookings);
router.get("/bookings/:id", auth, getBookingById);
router.patch("/bookings/:id/status", auth, checkPermission("bookings.manage"), updateBookingStatus);
router.post("/bookings/:id/assign-provider", auth, checkPermission("bookings.manage"), assignProvider);
router.get("/bookings/:id/provider-suggestions", auth, checkPermission("bookings.manage"), suggestProviders);
router.patch("/bookings/:id/assignment-response", auth, respondToAssignment);
router.get("/provider/assignments", auth, getProviderAssignments);
router.get("/bookings/:id/communication", auth, checkPermission("bookings.manage"), getBookingCommunication);
router.get("/bookings/:id/assignments/:assignmentId/communication-preview", auth, checkPermission("bookings.manage"), previewAssignmentCommunication);
router.post("/bookings/:id/assignments/:assignmentId/record-response", auth, checkPermission("bookings.manage"), recordAssignmentResponse);
router.post("/bookings/:id/assignments/:assignmentId/whatsapp-opened", auth, checkPermission("bookings.manage"), logWhatsAppInitiated);

export default router;
