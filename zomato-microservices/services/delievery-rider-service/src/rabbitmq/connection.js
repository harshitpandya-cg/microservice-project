const amqp = require("amqplib");
let connection;
let channel;

const connectRabbitMQ = async () => {
  try {
    connection = await amqp.connect(
      process.env.RABBITMQ_URL
    );

    channel = await connection.createChannel();

    await channel.assertExchange(
      "delivery_events",
      "topic",
      { durable: true }
    );

    await channel.assertQueue(
      "order_ready_queue",
      { durable: true }
    );

    await channel.bindQueue(
      "order_ready_queue",
      "delivery_events",
      "order.ready"
    );

    console.log("RabbitMQ connected");

    return channel;
  } 
  catch (error) {
    console.error(
      "RabbitMQ connection failed:",
      error.message
    );
    throw error;
  }
};

const getChannel = () => {
  if (!channel) {
    throw new Error("RabbitMQ channel not initialized");
  }
  return channel;
};

module.exports = {
  connectRabbitMQ,
  getChannel
};
