import { rateLimit } from "express-rate-limit"

const options = {
    standardHeaders: "draft-8",
    legacyHeaders: false
}

export const minuteLimiter = rateLimit({
    ...options,
    windowMs: 60 * 1000,
    limit: process.env.RATE_LIMIT_MINUTE,
    message: {
        error: "Minute request limit exceeded."
    }
})

export const hourlyLimiter = rateLimit({
    ...options,
    windowMs: 60 * 60 * 1000,
    limit: process.env.RATE_LIMIT_HOUR,
    message: {
        error: "Hourly request limit exceeded."
    }
})

export const dailyLimiter = rateLimit({
    ...options,
    windowMs: 24 * 60 * 60 * 1000,
    limit: process.env.RATE_LIMIT_DAY,
    message: {
        error: "Daily request limit exceeded."
    }
})
