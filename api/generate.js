

export default async function handler(request, response) {
   
    if (request.method !== 'POST') {
        response.status(405).json({ message: 'Method Not Allowed' });
        return;
    }
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        response.status(500).json({ message: 'API key not configured.' });
        return;
    }

    try {
        
        const { prompt, imageData, mimeType } = request.body;
        
        
        const payload = {
            contents: [{
                parts: [
                    { text: prompt },
                    { inlineData: { mimeType: mimeType, data: imageData } }
                ]
            }],
            generationConfig: {
                responseModalities: ['TEXT', 'IMAGE']
            },
        };

        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image-preview:generateContent?key=${apiKey}`;

        // 5. Make the request to the Google AI API from the server.
        const apiResponse = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!apiResponse.ok) {
            const error = await apiResponse.json();
            
            return response.status(apiResponse.status).json({ message: error.error.message });
        }

        const result = await apiResponse.json();
        const generatedImageDataPart = result?.candidates?.[0]?.content?.parts?.find(p => p.inlineData);

        if (!generatedImageDataPart) {
            return response.status(500).json({ message: 'AI did not return an image.' });
        }

        
        response.status(200).json({ imageData: generatedImageDataPart.inlineData.data });

    } catch (error) {
        console.error(error);
        response.status(500).json({ message: 'An internal error occurred.' });
    }
}
