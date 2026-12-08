import { timingSafeEqual } from "node:crypto"

const apiKeys = (process.env.API_KEYS || "")
    .split(",")
    .map(key => key.trim())
    .filter(Boolean)
    .map(key => Buffer.from(key))

if (apiKeys.length === 0) {
    throw new Error("API_KEYS is not configured")
}

export function authenticate(req, res, next) {

    const provided = Buffer.from(req.get("X-API-Key") || "")

    const valid = apiKeys.some(key =>
        provided.length === key.length &&
        timingSafeEqual(provided, key)
    )

    if (!valid) {
        return res.status(401).json({
            error: "Unauthorized"
        })
    }

    next()
}
