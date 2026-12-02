const { getChannel } = require("./connection");
const {
  assignRiderToOrder
} = require("../services/rider.service");

const startOrderConsumer = async () => {
  const channel = getChannel();

  await channel.prefetch(1);

  await channel.consume(
    "order_ready_queue",
    async (message) => {
      if (!message) {
        return;
      }

      try {
        const order = JSON.parse(
          message.content.toString()
        );

        console.log(
          "Received ready order:",
          order.orderId
        );

        const result = await assignRiderToOrder({
          orderId: order.orderId,
          pickupAddress: order.pickupAddress,
          deliveryAddress: order.deliveryAddress
        });

        if (result.assigned) {
          console.log(
            "Rider assigned:",
            result.rider.id
          );
        } else {
          console.log(result.message);
        }

        channel.ack(message);
      } catch (error) {
        console.error(
          "Order consumer error:",
          error.message
        );

        channel.nack(message, false, false);
      }
    }
  );

  console.log("Order-ready consumer started");
};

module.exports = {
  startOrderConsumer
};
