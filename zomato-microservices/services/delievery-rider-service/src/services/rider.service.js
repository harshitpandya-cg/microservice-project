const { pool } = require("../config/db");
const riderModel = require("../models/rider.model");
const { publishEvent } = require("../rabbitmq/publisher");

const createRider = async (data) => {
  return await riderModel.createRider(data);
};

const getAllRiders = async () => {
  return await riderModel.getAllRiders();
};

const getRiderById = async (id) => {
  return await riderModel.getRiderById(id);
};

const updateAvailability = async (id, isAvailable) => {
  const rider = await riderModel.getRiderById(id);

  if (!rider) {
    throw new Error("Rider not found");
  }

  if (rider.current_order_id !== null && isAvailable) {
    throw new Error(
      "Rider cannot become available while an order is assigned"
    );
  }

  return await riderModel.updateAvailability(
    id,
    isAvailable
  );
};

const updateLocation = async (id, latitude, longitude) => {
  return await riderModel.updateLocation(
    id,
    latitude,
    longitude
  );
};

const assignRiderToOrder = async ({
  orderId,
  pickupAddress,
  deliveryAddress
}) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const existingDelivery = await client.query(
      `SELECT id
       FROM deliveries
       WHERE order_id = $1`,
      [orderId]
    );

    if (existingDelivery.rows.length > 0) {
      await client.query("ROLLBACK");

      return {
        assigned: false,
        message: "Order already has a delivery"
      };
    }

    const riderResult = await client.query(
      `SELECT *
       FROM riders
       WHERE is_available = TRUE
         AND current_order_id IS NULL
       ORDER BY id
       FOR UPDATE SKIP LOCKED
       LIMIT 1`
    );

    if (riderResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return {
        assigned: false,
        message: "No available riders"
      };
    }

    const rider = riderResult.rows[0];

    await client.query(
      `UPDATE riders
       SET is_available = FALSE,
           current_order_id = $1
       WHERE id = $2`,
      [orderId, rider.id]
    );

    const deliveryResult = await client.query(
      `INSERT INTO deliveries
        (order_id, rider_id, pickup_address, delivery_address)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [
        orderId,
        rider.id,
        pickupAddress,
        deliveryAddress
      ]
    );

    await client.query("COMMIT");

    const delivery = deliveryResult.rows[0];

    await publishEvent("delivery.rider_assigned", {
      orderId,
      riderId: rider.id,
      deliveryId: delivery.id
    });

    return {
      assigned: true,
      rider,
      delivery
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const updateDeliveryStatus = async (
  deliveryId,
  status
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const deliveryResult = await client.query(
      `SELECT *
       FROM deliveries
       WHERE id = $1
       FOR UPDATE`,
      [deliveryId]
    );

    const delivery = deliveryResult.rows[0];

    if (!delivery) {
      throw new Error("Delivery not found");
    }

    const allowedStatuses = [
      "PICKED_UP",
      "IN_TRANSIT",
      "DELIVERED",
      "CANCELLED"
    ];

    if (!allowedStatuses.includes(status)) {
      throw new Error("Invalid delivery status");
    }

    const updatedResult = await client.query(
      `UPDATE deliveries
       SET delivery_status = $1,
           delivered_at = CASE
             WHEN $1 = 'DELIVERED'
             THEN CURRENT_TIMESTAMP
             ELSE delivered_at
           END
       WHERE id = $2
       RETURNING *`,
      [status, deliveryId]
    );

    if (
      status === "DELIVERED" ||
      status === "CANCELLED"
    ) {
      await client.query(
        `UPDATE riders
         SET is_available = TRUE,
             current_order_id = NULL
         WHERE id = $1`,
        [delivery.rider_id]
      );
    }

    await client.query("COMMIT");

    await publishEvent("delivery.status_updated", {
      orderId: delivery.order_id,
      riderId: delivery.rider_id,
      status
    });

    return updatedResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

module.exports = {
  createRider,
  getAllRiders,
  getRiderById,
  updateAvailability,
  updateLocation,
  assignRiderToOrder,
  updateDeliveryStatus
};
