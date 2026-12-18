
import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app.js";

describe("KnowledgeHub API", () => {
  it("should return a successful health check", async () => {
    const response = await request(app).get("/");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(
      "KnowledgeHub API is running"
    );
  });

  it("should return 404 for an unknown route", async () => {
    const response = await request(app).get("/unknown-route");

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toContain("Route not found");
  });
});

describe("Authentication validation", () => {
  it("should reject registration with invalid data", async () => {
    const response = await request(app)
      .post("/api/v1/auth/register")
      .send({
        fullName: "N",
        email: "invalid-email",
        password: "123",
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Validation failed");
    expect(response.body.errors.length).toBe(3);
  });

  it("should reject registration with missing fields", async () => {
    const response = await request(app)
      .post("/api/v1/auth/register")
      .send({});

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Validation failed");
  });

  it("should reject login with an invalid email", async () => {
    const response = await request(app)
      .post("/api/v1/auth/login")
      .send({
        email: "invalid-email",
        password: "Password123",
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Validation failed");
  });

  it("should reject login with a missing password", async () => {
    const response = await request(app)
      .post("/api/v1/auth/login")
      .send({
        email: "test@example.com",
        password: "",
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Validation failed");
  });
});
