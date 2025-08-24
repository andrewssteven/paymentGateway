const express = require("express");
const axios = require("axios");
const { v4: uuidv4 } = require("uuid");
require("dotenv").config();

const app = express();
app.use(express.json());

const payments = {};

// Initiate a payment
app.post("/api/v1/payments", async (req, res) => {
  const { firstName, lastName, phone, email, amount, state, country } =
    req.body;
  if (
    !firstName ||
    !lastName ||
    !phone ||
    !email ||
    !amount ||
    !state ||
    !country
  ) {
    return res
      .status(400)
      .json({ status: "error", message: "Missing required fields." });
  }

  try {
    // Initiate Paystack transaction
    const paystackRes = await axios.post(
      "https://api.paystack.co/transaction/initialize",
      {
        email,
        amount: amount * 100, // Paystack expects amount in kobo
        metadata: { firstName, lastName, phone, state, country },
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const paymentId = uuidv4();
    payments[paymentId] = {
      id: paymentId,
      customer_name: `${firstName} ${lastName}`,
      customer_email: email,
      amount,
      status: "pending",
      reference: paystackRes.data.data.reference,
    };

    res.status(201).json({
      payment: payments[paymentId],
      status: "success",
      message: "Payment initiated successfully.",
      authorization_url: paystackRes.data.data.authorization_url,
    });
    
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: "Payment initiation failed.",
      error: error.message,
    });
  }
});

// Get payment status
app.get("/api/v1/payments/:id", async (req, res) => {
  const payment = payments[req.params.id];
  if (!payment) {
    return res
      .status(404)
      .json({ status: "error", message: "Payment not found." });
  }

  try {
    // Verify transaction status from Paystack
    const verifyRes = await axios.get(
      `https://api.paystack.co/transaction/verify/${payment.reference}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        },
      }
    );
    payment.status = verifyRes.data.data.status;
    res.json({
      payment,
      status: "success",
      message: "Payment details retrieved successfully.",
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: "Failed to retrieve payment status.",
      error: error.message,
    });
  }
});

module.exports = app;
