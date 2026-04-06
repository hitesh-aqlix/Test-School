import mongoose from "mongoose";

import env from "../config/env.js";
import logger from "../config/logger.js";

const connectDb = async () => {
try {
    mongoose.set("strictQuery", true);
    await mongoose.connect(env.mongoUri);
    logger.info("Connected to MongoDB.");
} catch (error) {
    logger.error("Error connecting to MongoDB:", error);
    process.exit(1);
}
};

export default connectDb;

