import { createWorker, PSM  } from "tesseract.js"
import sharp from "sharp"


export async function imageToText(image) {
    const worker = await createWorker("fin+eng");

    try {
        await worker.setParameters({
            tessedit_pageseg_mode: PSM.AUTO
        });

        const processedImage = await sharp(Buffer.from(image, "base64"))
            .rotate()
            .grayscale()
            .normalize()
			.sharpen({ sigma: 1.0, m1: 0, m2: 3 })
            .toBuffer();

        const { data } = await worker.recognize(
            processedImage,
            { rotateAuto: true }
        );

        console.log("OCR confidence:", data.confidence);

        return data.text;
    } finally {
        await worker.terminate();
    }
}
