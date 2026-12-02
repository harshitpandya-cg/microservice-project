const riderService = require("../services/rider.service");

const createRider = async (req, res) => {
  try {
    const {
      name,
      phone,
      vehicle_type,
      vehicle_number
    } = req.body;

    if (
      !name ||
      !phone ||
      !vehicle_type ||
      !vehicle_number
    ) {
      return res.status(400).json({
        message: "All rider fields are required"
      });
    }

    const rider = await riderService.createRider({
      name,
      phone,
      vehicle_type,
      vehicle_number
    });

    res.status(201).json({
      message: "Rider created successfully",
      rider
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

const getAllRiders = async (req, res) => {
  try {
    const riders = await riderService.getAllRiders();

    res.status(200).json(riders);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

const getRiderById = async (req, res) => {
  try {
    const rider = await riderService.getRiderById(
      req.params.id
    );

    if (!rider) {
      return res.status(404).json({
        message: "Rider not found"
      });
    }

    res.status(200).json(rider);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

const updateAvailability = async (req, res) => {
  try {
    const { is_available } = req.body;

    if (typeof is_available !== "boolean") {
      return res.status(400).json({
        message: "is_available must be true or false"
      });
    }

    const rider = await riderService.updateAvailability(
      req.params.id,
      is_available
    );

    res.status(200).json({
      message: "Availability updated",
      rider
    });
  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
};

const updateLocation = async (req, res) => {
  try {
    const { latitude, longitude } = req.body;

    if (
      typeof latitude !== "number" ||
      typeof longitude !== "number"
    ) {
      return res.status(400).json({
        message: "Latitude and longitude must be numbers"
      });
    }

    const rider = await riderService.updateLocation(
      req.params.id,
      latitude,
      longitude
    );

    res.status(200).json({
      message: "Location updated",
      rider
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

const updateDeliveryStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const delivery = await riderService.updateDeliveryStatus(
      req.params.deliveryId,
      status
    );

    res.status(200).json({
      message: "Delivery status updated",
      delivery
    });
  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
};

module.exports = {
  createRider,
  getAllRiders,
  getRiderById,
  updateAvailability,
  updateLocation,
  updateDeliveryStatus
};
