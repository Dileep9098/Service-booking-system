import express from "express";

import {
    createCity,
    getAllCities,
    getActiveCities,
    getCityById,
    updateCity,
    deleteCity,
} from "../controllers/city.controller.js";

const router = express.Router();

// PUBLIC
router.get("/active", getActiveCities);

// ADMIN
router.get("/", getAllCities);
router.get("/:id", getCityById);
router.post("/", createCity);
router.put("/:id", updateCity);
router.delete("/:id", deleteCity);

export default router;