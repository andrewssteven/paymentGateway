const request = require("supertest");
const express = require("express");
const app = require("./api");

// Mock Paystack API responses
jest.mock("axios", () => {
  const original = jest.requireActual("axios");
  return {
    ...original,
    post: jest.fn().mockResolvedValue({
      data: {
        data: {
          reference: "test-ref",
          authorization_url: "https://paystack.com/pay/test",
        },
      },
    }),
    get: jest.fn().mockResolvedValue({
      data: {
        data: {
          status: "completed",
        },
      },
    }),
  };
});

describe("Payment Gateway API", () => {
  let paymentId;

  it("should initiate a payment", async () => {
    const res = await request(app).post("/api/v1/payments").send({
      firstName: "John",
      lastName: "Doe",
      phone: +2348098765432,
      email: "john@example.com",
      amount: 50,
      state: "Lagos",
      country: "Nigeria",
    });
    expect(res.statusCode).toBe(201);
    expect(res.body.status).toBe("success");
    expect(res.body.payment).toHaveProperty("id");
    paymentId = res.body.payment.id;
  });

  it("should retrieve payment status", async () => {
    // First, initiate a payment to get an id
    const res1 = await request(app).post("/api/v1/payments").send({
      firstName: "Jane",
      lastName: "Smith",
      phone: +2348098765432,
      email: "jane@example.com",
      amount: 100,
      state: "Abuja",
      country: "Nigeria",
    });
    const id = res1.body.payment.id;

    const res2 = await request(app).get(`/api/v1/payments/${id}`);
    expect(res2.statusCode).toBe(200);
    expect(res2.body.status).toBe("success");
    expect(res2.body.payment).toHaveProperty("status", "completed");
  });

  it("should return 400 for missing fields", async () => {
    const res = await request(app)
      .post("/api/v1/payments")
      .send({ firstName: "John" });
    expect(res.statusCode).toBe(400);
    expect(res.body.status).toBe("error");
  });

  it("should return 404 for unknown payment id", async () => {
    const res = await request(app).get("/api/v1/payments/unknown-id");
    expect(res.statusCode).toBe(404);
    expect(res.body.status).toBe("error");
  });
});
