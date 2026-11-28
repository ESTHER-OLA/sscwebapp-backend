
import { createClient } from "redis";

const redisClient = createClient({
  url: process.env.REDIS_URL,
});

redisClient.on("error", (error) => {
  console.error("Redis connection error:", error);
});

redisClient.on("connect", () => {
  console.log("Connecting to Redis...");
});

redisClient.on("ready", () => {
  console.log("Redis client is ready");
});

export const connectRedis = async () => {
  if (!process.env.REDIS_URL) {
    throw new Error("REDIS_URL is not configured");
  }

  if (!redisClient.isOpen) {
    await redisClient.connect();
  }

  if (!redisClient.isReady) {
    throw new Error("Redis client is not ready");
  }

  console.log("Redis connected successfully");
};

export default redisClient;
