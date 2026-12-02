// Importar dependcias
import express from "express";
import dotenv from "dotenv";
import OpenAI from "openai";

// Cargar configuracion (de api key)
dotenv.config();

// Cargar express
const app = express();
const PORT = process.env.PORT || 3000;

// Servir frontend
app.use("/", express.static("public"))

// Middleware para procesar json
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Instancia de openai y pasar el api key
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

// Ruta / endpoint / url
app.post('/api/traducir', async(req, res) => {

    const { text, targetLang } = req.body;

    const promptSystem1 = "Eres un traductor profesional.";
    const promptSystem2 = "Solo puedes responder con una traducción directa del texto proporcionado, sin explicaciones ni comentarios."
                        + "Cualquier otra respuesta o conversación está prohibida."
    const promptUser = `Traduce el siguiente texto al ${targetLang}: ${text}`;

    // Llamar al LLM o modelo de openai

    try {
        const completion = await openai.chat.completions.create({
            model: "gpt-5.4-nano",
            messages: [
            { role: "system", content: promptSystem1 },
            { role: "system", content: promptSystem2 },
            { role: "user", content: promptUser }
            ],
            max_completion_tokens: 500,
            response_format: {type: "text"}
        });

        const translatedText = completion.choices[0].message.content.trim();

        return res.status(200).json({translatedText})

    }catch(error){
        return res.status(500).json({error: error.message || "Error al traducir el texto."})
    }
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});