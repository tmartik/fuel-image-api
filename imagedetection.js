import { openAiRequest } from "./openai.js"
import { readFileSync } from "node:fs"
import { imageToText } from "./ocr.js"


export async function classifyImage(image) {

    const prompt = readFileSync(
        new URL("./prompts/imageclassification.txt", import.meta.url),
        "utf8"
    )
    const result = await openAiRequest(prompt, image)

    return result
}

export async function detectFuelPricesFromSign(image) {

    const prompt = readFileSync(
        new URL("./prompts/signprices.txt", import.meta.url),
        "utf8"
    )
    const result = await openAiRequest(prompt, image)

    return result
}

export async function detectOdometerDistance(image) {

    const prompt = readFileSync(
        new URL("./prompts/odometerdistance.txt", import.meta.url),
        "utf8"
    )
    const result = await openAiRequest(prompt, image)

    return result
}

export async function detectFromPump(image) {

    const prompt = readFileSync(
        new URL("./prompts/pumpprices.txt", import.meta.url),
        "utf8"
    )
    const result = await openAiRequest(prompt, image)

    return result
}

export async function detectFromReceipt(image) {

    // First detect text in image; this makes it easier to read the receipt
    const text = await imageToText(image)

    console.log("OCR TEXT:")
    console.log(text)

    const prompt = readFileSync(
        new URL("./prompts/receipttextdetection.txt", import.meta.url),
        "utf8"
    ).replaceAll('${text}', text)

    // Detect receipt details from text input
    const result = await openAiRequest(prompt, null)

    return result
}
