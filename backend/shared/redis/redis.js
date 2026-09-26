import Redis from "ioredis"

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379", {
    maxRetriesPerRequest: 1,
    retryStrategy(times) {
        if (times > 3) return null;
        return Math.min(times * 100, 1000);
    }
})

redis.on("error", (err) => {
    console.warn("Redis Warning:", err.message)
})

redis.on("connect", () => {
    console.log("Redis connected")
})

export default redis