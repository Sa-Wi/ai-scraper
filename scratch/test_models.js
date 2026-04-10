const { GoogleGenAI } = require('@google/genai');
require('dotenv').config();

const genAI = new GoogleGenAI({ 
    apiKey: process.env.GEMINI_API_KEY,
    apiVersion: 'v1'
});

async function listModels() {
    try {
        console.log('Fetching models...');
        // Note: The SDK might have a different way to list models, 
        // let's try calling a simple generation first with a known safe model name.
        const response = await genAI.models.generateContent({
            model: "gemini-1.5-flash",
            contents: [{ role: 'user', parts: [{ text: "hi" }] }]
        });
        console.log('Success with gemini-1.5-flash');
    } catch (error) {
        console.log('Error listing models:', error.message);
    }
}

listModels();
