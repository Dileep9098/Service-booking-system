import express from "express";
import auth from "../middleware/auth.js";
import checkPermission from "../middleware/checkPermission.js";
import multer from "multer";
import {
  createAddress,
  createCity,
  createOrUpdateCustomerProfile,
  createOrUpdateProviderProfile,
  createService,
  updateService,
  deleteService,
  toggleServiceStatus,
  createServiceArea,
  createServiceCategory,
  getCities,
  getMyAddresses,
  getServiceAreas,
  getServiceCategories,
  getServices,
  updateAddress,
  deleteAddress,
  getMyProviderProfile,
  getMyCustomerProfile,
  verifyProvider,
  getProviderProfiles,
  upsertProviderAvailability,
  getMyProviderAvailability,
  createProviderDocument,
  getMyProviderDocuments,
  updateProviderStatus,
  createProviderByAdmin,
  selfRegisterProvider,
  getProviderDocumentsForAdmin,
  reviewProviderDocument,
  updateProviderVerificationChecklist,
  updateServiceCategory,
  deleteServiceCategory
} from "../controllers/marketplaceController.js";

const providerDocumentUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (file.mimetype.startsWith("image/") || file.mimetype === "application/pdf") {
      callback(null, true);
    } else {
      callback(new Error("Only images and PDF files are allowed"));
    }
  }
});

const router = express.Router();

router.get("/cities", getCities);
router.get("/service-areas", getServiceAreas);
router.get("/categories", getServiceCategories);
router.get("/services", getServices);

router.post("/cities", auth, createCity);
router.post("/service-areas", auth, createServiceArea);
router.post("/categories", auth, checkPermission("categories.create"), createServiceCategory);
router.put("/categories/:id", auth, checkPermission("categories.update"), updateServiceCategory);
router.delete("/categories/:id", auth, checkPermission("categories.delete"), deleteServiceCategory);
router.post("/services", auth, checkPermission("services.create"), createService);
router.put("/services/:id", auth, checkPermission("services.update"), updateService);
router.patch("/services/:id/status", auth, checkPermission("services.update"), toggleServiceStatus);
router.delete("/services/:id", auth, checkPermission("services.delete"), deleteService);

router.put("/providers/profile", auth, createOrUpdateProviderProfile);
router.put("/customers/profile", auth, createOrUpdateCustomerProfile);
router.post("/customer-addresses", auth, createAddress);
router.get("/customer-addresses", auth, getMyAddresses);
router.put("/customer-addresses/:id", auth, updateAddress);
router.delete("/customer-addresses/:id", auth, deleteAddress);

router.get("/providers/profile", auth, getMyProviderProfile);
router.get("/customers/profile", auth, getMyCustomerProfile);
router.get("/providers", auth,  getProviderProfiles);
router.post("/providers/register", selfRegisterProvider);
router.post("/providers/admin", auth, checkPermission("providers.create"), createProviderByAdmin);
router.patch("/providers/:id/verification", auth, checkPermission("providers.verify"), verifyProvider);
router.patch("/providers/:id/status", auth, checkPermission("providers.update"), updateProviderStatus);
router.patch("/providers/:id/checklist", auth, checkPermission("providers.verify"), updateProviderVerificationChecklist);
router.get("/providers/:id/documents", auth, checkPermission("providers.verify"), getProviderDocumentsForAdmin);
router.patch("/provider-documents/:documentId/review", auth, checkPermission("providers.verify"), reviewProviderDocument);
router.get("/providers/availability", auth, getMyProviderAvailability);
router.put("/providers/availability", auth, upsertProviderAvailability);
router.get("/providers/documents", auth, getMyProviderDocuments);
router.post("/providers/documents", auth, providerDocumentUpload.single("file"), createProviderDocument);

export default router;
