const express = require("express");
const router = express.Router();
const riderController = require("../controllers/rider.controller");
const authMiddleware = require("../middleware/auth");
const authorizeRole = require("../middleware/authorizeRole");

router.post(
  "/",
  authMiddleware,
  authorizeRole("admin"),
  riderController.createRider
);

router.get(
  "/",
  authMiddleware,
  authorizeRole("admin"),
  riderController.getAllRiders
);

router.get(
  "/:id",
  authMiddleware,
  authorizeRole("admin"),
  riderController.getRiderById
);

router.patch(
  "/:id/availability",
  authMiddleware,
  authorizeRole("rider", "admin"),
  riderController.updateAvailability
);

router.patch(
  "/:id/location",
  authMiddleware,
  authorizeRole("rider", "admin"),
  riderController.updateLocation
);

router.patch(
  "/deliveries/:deliveryId/status",
  authMiddleware,
  authorizeRole("rider", "admin"),
  riderController.updateDeliveryStatus
);

module.exports = router;