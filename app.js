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

const userSessions = {};
const AGENT_ID = "agent_6b15bc4ce3ac8191b246597e036b2d5f";

// Enviar un mensaje a la sesión y esperar la respuesta completa del agente
async function enviarMensaje(sessionId, text) {
    const partes = new Map();

    // 1. Abrir el stream ANTES de mandar el mensaje para no perder eventos
    const events = await openai.beta.agents.sessions.events.stream(sessionId);

    try {
        // 2. Mandar el mensaje del usuario
        await openai.beta.agents.sessions.events.create(sessionId, {
            events: [{
                type: "agent.session.input.message",
                input: [{ role: "user", content: [{ type: "input_text", text }] }]
            }]
        });

        // 3. Ir juntando el texto hasta que el turno termine
        for await (const event of events) {
            const clave = `${event.item_id}:${event.content_index}`;

            if (event.type === "agent.session.turn.output_text.delta") {
                partes.set(clave, (partes.get(clave) ?? "") + event.delta);
            } else if (event.type === "agent.session.turn.output_text.done") {
                partes.set(clave, event.text);
            }

            if (event.type === "error") throw new Error(event.error.message);
            if (event.type === "agent.session.turn.failed" && event.turn.subagent_id === null)
                throw new Error(`El turno falló: ${event.turn.error?.message ?? ""}`);
            if (event.type === "agent.session.turn.cancelled" && event.turn.subagent_id === null)
                throw new Error("El turno fue cancelado");
            if (event.type === "agent.session.turn.completed" && event.turn.subagent_id === null)
                break;
        }
    } finally {
        events.controller.abort(); // cerrar el stream
    }

    return [...partes.values()].join("");
}


// Ruta / endpoint / url
app.post('/api/chatbot', async(req, res) => {


    // Recibir pregunta del usuario
    const { userId, message } = req.body;

    if(!message) return res.status(404).json({error: "Has mandado un mensaje vacio!!"})



    // Peticion al modelo de inteligencia artificial
    try {
        let reply;

        if (!userSessions[userId]) {
            // Primer mensaje: crear la sesión CON el mensaje inicial
            const events = await openai.beta.agents.sessions.create({
                agent_id: AGENT_ID,
                environment: { type: "none" },
                input: message,
                stream: true
            });

            events.withResultCollection();
            for await (const event of events) {
                if (event.type === "error") throw new Error(event.error.message);
            }
            const result = await events.finalResult();

            userSessions[userId] = result.session_id; // guardar para los siguientes mensajes
            reply = result.output_text;

            console.log("Sesión creada: ", result.session_id);
        } else {
            // Mensajes siguientes: continuar la sesión existente
            reply = await enviarMensaje(userSessions[userId], message);
        }

        // Devolver respuesta
        return res.status(200).json({ reply });

    } catch (error) {
        console.log("Error:", error);

        return res.status(500).json({
            error: "Error al generar la respuesta"
        });
    }


});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});