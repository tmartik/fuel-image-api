# Fuel Image API

REST API for extracting fuel prices, refueling data and vehicle odometer readings from images using OpenAI and Tesseract OCR.

## Supported image types

- `odometer` – Vehicle odometer display
- `sign` – Fuel station price sign
- `pump` – Fuel pump display
- `receipt` – Fuel receipt

## Technologies

- Node.js
- Express
- Multer
- OpenAI API
- Tesseract.js
- Sharp
- express-rate-limit

## Requirements

- Node.js 22.9.0 or later
- OpenAI API key

## Installation

```bash
npm ci
```

## Configuration

Create a `.env` file in the project root:

```env
PORT=3000
TRUST_PROXY=1
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4.1-mini
API_KEYS=your_api_key_1,your_api_key_2
RATE_LIMIT_MINUTE=5
RATE_LIMIT_HOUR=10
RATE_LIMIT_DAY=30
```

`API_KEYS` contains a comma-separated list of accepted API keys for applications using your service. Rate limits are applied per IP address.
`TRUST_PROXY` specifies the number of trusted reverse proxy hops used by Express to determine the client IP address for IP-based rate limiting.

## Running the server

```bash
npm start
```

## API

### POST /parseimage

Automatically classifies an uploaded image and returns extracted data as JSON.

- Content type: `multipart/form-data`
- File field: `image`
- Maximum file size: 10 MB
- Authentication header: `X-API-Key`

```bash
curl -X POST http://localhost:3000/parseimage \
  -H "X-API-Key: your_api_key" \
  -F "image=@image.jpg"
```

## Command-line usage

```bash
npm start -- image.jpg
```

## Image processing

Images are automatically classified using OpenAI Vision. Odometer displays, fuel price signs and pump displays are processed directly using Vision. Fuel receipts are preprocessed using Sharp and recognized using Tesseract OCR and OpenAI.

Uploaded images are processed in memory. Rate limit counters are stored in memory and reset on server restart.

