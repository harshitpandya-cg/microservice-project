const { getChannel } = require("./connection");
const publishEvent = async (routingKey, data) => {
  const channel = getChannel();

  const message = Buffer.from(
    JSON.stringify(data)
  );

  channel.publish(
    "delivery_events",
    routingKey,
    message,
    {
      persistent: true,
      contentType: "application/json"
    }
  );

  console.log(
    `Event published: ${routingKey}`
  );
};

module.exports = {
  publishEvent
};
