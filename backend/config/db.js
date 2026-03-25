import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

let memoryServer;

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    const allowMemoryFallback =
      process.env.ALLOW_MEMORY_FALLBACK === "true" ||
      process.env.NODE_ENV !== "production";

    if (!allowMemoryFallback) {
      console.error(`Database connection failed: ${error.message}`);
      process.exit(1);
    }

    try {
      memoryServer = await MongoMemoryServer.create();
      const memoryUri = memoryServer.getUri();
      const conn = await mongoose.connect(memoryUri);
      console.log(`MongoDB memory server connected: ${conn.connection.host}`);
      return conn;
    } catch (memoryError) {
      console.error(`Database connection failed: ${memoryError.message}`);
      process.exit(1);
    }
  }
};

const stopMemoryServer = async () => {
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};

export default connectDB;
export { stopMemoryServer };
