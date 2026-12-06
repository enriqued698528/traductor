
const userId = Date.now() + Math.floor(777 + Math.random() * 7000); // Generar un ID único para el usuario 
const THEME_KEY = "traductor-theme";

function getPreferredTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const toggle = document.getElementById("themeToggle");
    if (!toggle) return;
    const nextLabel = theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro";
    toggle.setAttribute("aria-label", nextLabel);
    toggle.setAttribute("title", nextLabel);
}

applyTheme(getPreferredTheme());

const themeToggle = document.getElementById("themeToggle");
if (themeToggle) {
    themeToggle.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
        const next = current === "dark" ? "light" : "dark";
        localStorage.setItem(THEME_KEY, next);
        applyTheme(next);
    });
}

window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (event) => {
    if (localStorage.getItem(THEME_KEY)) return;
    applyTheme(event.matches ? "dark" : "light");
});

let sendButton = document.querySelector("#sendButton");
const input = document.getElementById("inputText");

  // 1. Escuchar cuando se presiona una tecla dentro del input
  input.addEventListener("keydown", function(event) {
    // 2. Verificar si la tecla es Enter
    if (event.key === "Enter") {
      // Evita que se recargue la página si el input está dentro de un <form>
      event.preventDefault(); 
      console.log("presiono enter:", input);
      // 3. Disparar el clic del botón
      sendButton.click();
    }
  });

sendButton.addEventListener("click", async() => {



    let inputText = document.querySelector("#inputText").value.trim();

    if(!inputText) return false;



    // Meter el mensaje del usuario a la caja de mensajes
    const userMessage = document.createElement("div");
    userMessage.className = "chat__message chat__message--user";
    userMessage.textContent = inputText;

    const messagesContainer = document.querySelector(".chat__messages");
    messagesContainer.appendChild(userMessage);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    // Peticion ajax al backend
    try{
        const response = await fetch("/api/chatbot", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({
                userId: userId,  // Puedes reemplazar esto con un ID real si lo deseas
                message: inputText
            })
        });
        const data = await response.json();

        //alert(data.reply);

        // Agregaré el mensaje de la IA al chat
        const aiMessage = document.createElement("div");
        aiMessage.className = "chat__message chat__message--bot";
        aiMessage.textContent = data.reply;

        messagesContainer.appendChild(aiMessage);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;  



    }catch(error){
        console.log("Error:", error);
    }

        // Vaciar el input de tipo texto
        input.value = "";
        //console.log("limpio valor:", inputText.value);
});