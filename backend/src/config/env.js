import dotenv from "dotenv";

dotenv.config();

const nodeEnv = process.env.NODE_ENV ?? "development";

const env = {
  nodeEnv,
  isProduction: nodeEnv === "production",
  port: Number(process.env.PORT ?? 5000),
  apiPrefix: process.env.API_PREFIX ?? "/api/v1",
  clientUrl: process.env.CLIENT_URL ?? "http://localhost:5173",
  mongoUri:
    process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/vidhyadhristi-erp",
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET,
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? "15m",
  refreshCookieName:
    process.env.REFRESH_COOKIE_NAME ?? "vidhyadhristi_refresh_token",
  refreshTokenTtlDays: Number(process.env.REFRESH_TOKEN_TTL_DAYS ?? 7),
  bcryptSaltRounds: Number(process.env.BCRYPT_SALT_ROUNDS ?? 12),
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS ?? 900000),
  rateLimitMax: Number(process.env.RATE_LIMIT_MAX ?? 300),
  logLevel:
    process.env.LOG_LEVEL ?? (nodeEnv === "production" ? "info" : "debug"),
  adminSeedEmail: process.env.ADMIN_SEED_EMAIL ?? "",
  adminSeedPassword: process.env.ADMIN_SEED_PASSWORD ?? "",
  adminSeedFirstName: process.env.ADMIN_SEED_FIRST_NAME ?? "System",
  adminSeedLastName: process.env.ADMIN_SEED_LAST_NAME ?? "Admin",
  adminSeedForceUpdate: process.env.ADMIN_SEED_FORCE_UPDATE === "true",
};

const missingVariables = ["JWT_ACCESS_SECRET"].filter((key) => !process.env[key]);

if (missingVariables.length > 0) {
  throw new Error(
    `Missing required environment variables: ${missingVariables.join(", ")}`,
  );
}

export default env;
