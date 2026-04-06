import bcrypt from "bcryptjs";

import env from "../config/env.js";
import logger from "../config/logger.js";
import { ROLES } from "../constants/roles.js";
import connectDb from "../db/connectDb.js";
import User from "../models/User.js";

const seedAdmin = async () => {
  if (!env.adminSeedEmail || !env.adminSeedPassword) {
    throw new Error(
      "ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD must be defined to seed the admin user.",
    );
  }

  await connectDb();

  const passwordHash = await bcrypt.hash(
    env.adminSeedPassword,
    env.bcryptSaltRounds,
  );

  const payload = {
    email: env.adminSeedEmail.toLowerCase(),
    passwordHash,
    role: ROLES.ADMIN,
    status: "active",
    permissions: ["*"],
    profile: {
      firstName: env.adminSeedFirstName,
      lastName: env.adminSeedLastName,
      phoneNumber: "",
      avatarUrl: "",
    },
  };

  const existingAdmin = await User.findOne({ email: payload.email }).select(
    "+passwordHash",
  );

  if (existingAdmin) {
    if (!env.adminSeedForceUpdate) {
      logger.warn(
        `Admin user already exists for ${payload.email}. Skipping update. Set ADMIN_SEED_FORCE_UPDATE=true to overwrite the existing admin seed.`,
      );
      process.exit(0);
    }

    existingAdmin.passwordHash = payload.passwordHash;
    existingAdmin.role = payload.role;
    existingAdmin.status = payload.status;
    existingAdmin.permissions = payload.permissions;
    existingAdmin.profile = {
      ...existingAdmin.profile,
      ...payload.profile,
    };
    await existingAdmin.save();
    logger.info(`Updated existing admin user: ${payload.email}`);
  } else {
    await User.create(payload);
    logger.info(`Created admin user: ${payload.email}`);
  }

  process.exit(0);
};

seedAdmin().catch((error) => {
  logger.error({ err: error }, "Failed to seed admin user.");
  process.exit(1);
});
