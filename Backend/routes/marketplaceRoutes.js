import express from "express";
import auth from "../middleware/auth.js";
import checkPermission from "../middleware/checkPermission.js";
import {
  createAddress,
  createCity,
  createOrUpdateCustomerProfile,
  createOrUpdateProviderProfile,
  createService,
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
  getMyProviderDocuments
} from "../controllers/marketplaceController.js";

const router = express.Router();

router.get("/cities", getCities);
router.get("/service-areas", getServiceAreas);
router.get("/categories", getServiceCategories);
router.get("/services", getServices);

router.post("/cities", auth, createCity);
router.post("/service-areas", auth, createServiceArea);
router.post("/categories", auth, createServiceCategory);
router.post("/services", auth,  createService);

router.put("/providers/profile", auth, createOrUpdateProviderProfile);
router.put("/customers/profile", auth, createOrUpdateCustomerProfile);
router.post("/customer-addresses", auth, createAddress);
router.get("/customer-addresses", auth, getMyAddresses);
router.put("/customer-addresses/:id", auth, updateAddress);
router.delete("/customer-addresses/:id", auth, deleteAddress);

router.get("/providers/profile", auth, getMyProviderProfile);
router.get("/customers/profile", auth, getMyCustomerProfile);
router.get("/providers", auth,  getProviderProfiles);
router.patch("/providers/:id/verification", auth, verifyProvider);
router.get("/providers/availability", auth, getMyProviderAvailability);
router.put("/providers/availability", auth, upsertProviderAvailability);
router.get("/providers/documents", auth, getMyProviderDocuments);
router.post("/providers/documents", auth, createProviderDocument);

export default router;
