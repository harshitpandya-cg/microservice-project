require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { createProxyMiddleware } = require("http-proxy-middleware");

const app = express();

app.use(cors());

app.get("/health", (req, res)=>{
  res.json({
    service: "api-gateway",
    status: "OK"
  });
});

app.use("/api/auth", createProxyMiddleware({
  target: process.env.USER_ORDER_SERVICE_URL,
  changeOrigin: true
}));

app.use("/api/orders", createProxyMiddleware({
  target: process.env.USER_ORDER_SERVICE_URL,
  changeOrigin: true
}));

app.use("/api/restaurants", createProxyMiddleware({
  target: process.env.RESTAURANT_SERVICE_URL,
  changeOrigin: true
}));

const PORT = process.env.PORT || 4000;

app.listen(PORT, ()=>{
  console.log(`API gateway running on PORT ${PORT}`);
});