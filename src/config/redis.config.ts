import IORedis, { Redis } from "ioredis";
import RedLock from "redlock";
import { serverConfig } from ".";
export const redisClient = new IORedis(serverConfig.REDIS_SERVER_URL);

function connectToRedis() {
  try {
    let connection: any;
    return () => {
      if (!connection) {
        //implemented singleton design pattern
        connection = new Redis(serverConfig.REDIS_SERVER_URL);
        return connection;
      }
      return connection;
    };
  } catch (error) {
    console.log("Error connecting to Redis ", error);
    throw error;
  }
}
export const getRedisConnObject = connectToRedis();
export const redLock = new RedLock([getRedisConnObject()], {
  driftFactor: 0.01, //time in ms
  retryCount: 10,
  retryDelay: 200, //time in ms
  retryJitter: 200, //time in ms
});
