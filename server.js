import fs from "node:fs"
import express from "express"
import multer from "multer"

import { authenticate } from "./auth.js"

import {
    minuteLimiter,
    hourlyLimiter,
    dailyLimiter
} from "./ratelimit.js"

import {
    classifyImage,
    detectFuelPricesFromSign,
    detectOdometerDistance,
    detectFromPump,
    detectFromReceipt
} from "./imagedetection.js"

const app = express()

const trustProxy = Number(process.env.TRUST_PROXY ?? 0)

if (!Number.isInteger(trustProxy) || trustProxy < 0) {
    throw new Error("Invalid TRUST_PROXY value!")
}

console.log("Trust proxy:", trustProxy)
app.set("trust proxy", trustProxy)


const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024
    }
})

async function execute(image) {

    const classification = await classifyImage(image)
    console.log("classification:", classification)

    let result = null

    switch (classification.image_type) {

        case "odometer":
            result = await detectOdometerDistance(image)
            break

        case "sign":
            result = await detectFuelPricesFromSign(image)
            break

        case "pump":
            result = await detectFromPump(image)
            break

        case "receipt":
            result = await detectFromReceipt(image)
            break

        default:
            console.log("Cannot process image")
    }

    return {
        image_type: classification.image_type,
        data: result
    }
}

app.get("/health", authenticate, (req, res) => {
    const forwarded = req.get("X-Forwarded-For")
    const proxyChain = forwarded
        ? forwarded.split(",").map(ip => ip.trim())
        : []

    res.json({
        status: "ok",
        trustProxy: app.get("trust proxy"),
        ip: req.ip,
        ips: req.ips,
        remoteAddress: req.socket.remoteAddress,
        forwardedFor: proxyChain,
        forwardedCount: proxyChain.length
    })
})

app.post("/parse", minuteLimiter, hourlyLimiter, dailyLimiter, authenticate, upload.single("image"), async (req, res) => {

    try {
        if (!req.file) {
            return res.status(400).json({
                error: "No image provided"
            })
        }

        if (!req.file.mimetype.startsWith("image/")) {
            return res.status(400).json({
                error: "Invalid image type"
            })
        }

        console.log("Received image:", req.file.originalname)

        const image = req.file.buffer.toString("base64")
        const result = await execute(image)

        res.json(result)

    } catch (error) {
        console.error(error)

        res.status(500).json({
            error: "Image processing failed"
        })
    }
})

app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        return res.status(400).json({
            error: err.message
        })
    }

    console.error(err)
    res.status(500).json({
        error: "Internal server error"
    })
})

const filename = process.argv[2]

if (filename) {

    try {
        console.log("Reading image:", filename)

        const image = fs.readFileSync(filename).toString("base64")
        const result = await execute(image)

        console.log(JSON.stringify(result, null, 2))

    } catch (error) {
        console.error(error)
        process.exitCode = 1
    }

} else {

	const PORT = process.env.PORT || 3000

    app.listen(PORT, "0.0.0.0", () => {
        console.log(`Server running on port ${PORT}`)
    })

	console.log("Using OpenAI model:", process.env.OPENAI_MODEL)
	console.log("API keys:", process.env.API_KEYS.split(',').length)
	console.log("Minute rate limit:", process.env.RATE_LIMIT_MINUTE)
	console.log("Hourly rate limit:", process.env.RATE_LIMIT_HOUR)
	console.log("Daily rate limit:", process.env.RATE_LIMIT_DAY)
}
