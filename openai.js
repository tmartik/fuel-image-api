export async function openAiRequest(prompt, image) {
	if(!!!process.env.OPENAI_API_KEY) {
		throw new Error("API key not found!")
	}
	
	if(!!!process.env.OPENAI_MODEL) {
		throw new Error("Model not set!")
	}

	const content =  [
		{
			type: "input_text",
			text: prompt
		}
	]

	if(!!image) {
		content.push({
			type: "input_image",
			image_url: `data:image/jpeg;base64,${image}`,
			detail: "high"
		})
	}
	
	const input = [{
		role: "user",
		content: content
	}]

	console.log('Processing on OpenAI...')
	const res = await fetch("https://api.openai.com/v1/responses", {
	  method: "POST",
	  headers: {
		"Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
		"Content-Type": "application/json"
	  },
	  body: JSON.stringify({
		model: process.env.OPENAI_MODEL,
		store: false,
		input: input,
		text: {
		  format: { type: "json_object" }
		}
	  })
	})
	
	const data = await res.json()

	if (!res.ok) throw new Error(JSON.stringify(data))

	const result = JSON.parse(
	  data.output.find(o => o.type === "message")
		.content.find(c => c.type === "output_text").text
	)
	
	console.log('Cost:', data.usage.total_tokens)

	return result
}
