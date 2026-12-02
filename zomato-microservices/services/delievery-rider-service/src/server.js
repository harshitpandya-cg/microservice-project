require("dotenv").config();
const express = require("express");

const { connectDB } = require("./config/db");

const {
  connectRabbitMQ
} = require("./rabbitmq/connection");

const {
  startOrderConsumer
} = require("./rabbitmq/consumer");

const riderRoutes = require("./routes/rider.routes");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({
    service: "Delivery Rider Service",
    status: "Running"
  });
});

app.use("/api/riders", riderRoutes);

const startServer = async () => {
  try {
    await connectDB();

    await connectRabbitMQ();

    await startOrderConsumer();

    const PORT = process.env.PORT || 5003;

    app.listen(PORT, () => {
      console.log(
        `Delivery Rider Service running on port ${PORT}`
      );
    });
  } catch (error) {
    console.error(
      "Server startup failed:",
      error.message
    );

    process.exit(1);
  }
};

startServer();
