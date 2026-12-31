import CustomerVisitCity from "../models/city.model.js";

// CREATE CITY
export const createCity = async (req, res) => {
    try {
        const { city, address } = req.body;
        console.log("Received city data:", req.body);

        if (typeof city !== "string" || !city.trim()) {
            return res.status(400).json({
                success: false,
                message: "City name is required",
            });
        }

        const cityName = city.trim();

        // const existingCity = await CustomerVisitCity.findOne({
        //     city: { $regex: `^${cityName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
        // });

        // if (existingCity) {
        //     return res.status(409).json({
        //         success: false,
        //         message: "City already exists",
        //     });
        // }

        const newCity = await CustomerVisitCity.create({
            city: cityName,
            address: address?.trim() || "",
        });

        return res.status(201).json({
            success: true,
            message: "City created successfully",
            data: newCity,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// GET ALL CITIES - ADMIN
export const getAllCities = async (req, res) => {
    try {
        const cities = await CustomerVisitCity.find()
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: cities.length,
            data: cities,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// GET ACTIVE CITIES - PUBLIC
export const getActiveCities = async (req, res) => {
    try {
        const cities = await CustomerVisitCity.find({
            status: "ACTIVE",
        })
            .select("_id city")
            .sort({ city: 1 });

        return res.status(200).json({
            success: true,
            count: cities.length,
            data: cities,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// GET SINGLE CITY
export const getCityById = async (req, res) => {
    try {
        const city = await CustomerVisitCity.findById(req.params.id);

        if (!city) {
            return res.status(404).json({
                success: false,
                message: "City not found",
            });
        }

        return res.status(200).json({
            success: true,
            data: city,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// UPDATE CITY
export const updateCity = async (req, res) => {
    try {
        const { city: cityName, address, status } = req.body;

        const existingRecord = await CustomerVisitCity.findById(req.params.id);

        if (!existingRecord) {
            return res.status(404).json({
                success: false,
                message: "City not found",
            });
        }

        if (cityName !== undefined) {
            if (typeof cityName !== "string" || !cityName.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "City name cannot be empty",
                });
            }

            const normalizedCity = cityName.trim();

            // const duplicateCity = await CustomerVisitCity.findOne({
            //     _id: { $ne: existingRecord._id },
            //     city: {
            //         $regex: `^${normalizedCity.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
            //         $options: "i",
            //     },
            // });

            // if (duplicateCity) {
            //     return res.status(409).json({
            //         success: false,
            //         message: "Another city with this name already exists",
            //     });
            // }

            existingRecord.city = normalizedCity;
        }

        if (address !== undefined) {
            existingRecord.address = address.trim();
        }

        if (status !== undefined) {
            if (!["ACTIVE", "INACTIVE"].includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid city status",
                });
            }

            existingRecord.status = status;
        }

        await existingRecord.save();

        return res.status(200).json({
            success: true,
            message: "City updated successfully",
            data: existingRecord,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// DELETE CITY
export const deleteCity = async (req, res) => {
    try {
        const city = await CustomerVisitCity.findByIdAndDelete(req.params.id);

        if (!city) {
            return res.status(404).json({
                success: false,
                message: "City not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "City deleted successfully",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};