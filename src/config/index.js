
import "dotenv/config";

const accessTokenSecret = process.env.ACCESS_TOKEN_SECRET;
const refreshTokenSecret = process.env.REFRESH_TOKEN_SECRET;

if (!accessTokenSecret || accessTokenSecret.trim().length < 32) {
  throw new Error(
    "FATAL: ACCESS_TOKEN_SECRET must be defined and at least 32 characters long."
  );
}

if (!refreshTokenSecret || refreshTokenSecret.trim().length < 32) {
  throw new Error(
    "FATAL: REFRESH_TOKEN_SECRET must be defined and at least 32 characters long."
  );
}

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("FATAL: DATABASE_URL must be defined in .env");
}

export const config = {
  port: Number(process.env.PORT) || 5000,
  accessTokenSecret,
  refreshTokenSecret,
  databaseUrl,
  apiUrl: process.env.API_URL,
};
