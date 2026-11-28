import {createClient} from "redis";
import { REDIS_URI } from "../../config/config.service.js";
export const redisClient = createClient({
  url: REDIS_URI,
  RESP:3,
});

export const redisConnect = async () => {
  try {
    await redisClient.connect();
    console.log("Redis connected successfully");
  } catch (error) {
    console.error("Redis connection error:", error);
  }
};