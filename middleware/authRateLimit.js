
import rateLimit from "express-rate-limit";
import { RedisStore } from "rate-limit-redis";
import redisClient from "../config/redis.js";

const createRateLimiter = ({
  name,
  windowMs,
  limit,
  message,
}) => {
  return rateLimit({
    windowMs,
    limit,

    standardHeaders: "draft-8",
    legacyHeaders: false,

    // Each limiter has its own Redis key namespace.
    store: new RedisStore({
      sendCommand: (...args) => redisClient.sendCommand(args),
      prefix: `ssc:rate-limit:${name}:`,
    }),

    message: { message },

    // Do not silently bypass limits if Redis fails.
    passOnStoreError: false,
  });
};

export const registerLimiter = createRateLimiter({
  name: "register",
  windowMs: 60 * 60 * 1000,
  limit: 5,
  message: "Too many registration attempts. Please try again later.",
});

export const loginLimiter = createRateLimiter({
  name: "login",
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: "Too many login attempts. Please try again in 15 minutes.",
});

export const verifyOTPLimiter = createRateLimiter({
  name: "verify-otp",
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: "Too many OTP verification requests. Please try again in 15 minutes.",
});

export const resendOTPLimiter = createRateLimiter({
  name: "resend-otp",
  windowMs: 60 * 60 * 1000,
  limit: 5,
  message: "Too many OTP resend requests. Please try again later.",
});
