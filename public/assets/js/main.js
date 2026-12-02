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

let translateButton = document.querySelector("#translateButton");
const input = document.getElementById("inputText");

  // 1. Escuchar cuando se presiona una tecla dentro del input
  input.addEventListener("keydown", function(event) {
    // 2. Verificar si la tecla es Enter
    if (event.key === "Enter") {
      // Evita que se recargue la página si el input está dentro de un <form>
      event.preventDefault(); 
      
      // 3. Disparar el clic del botón
      translateButton.click();
    }
  });

translateButton.addEventListener("click", async() => {

    let inputText = document.querySelector("#inputText");

    // Valor a traducir
    const text = inputText.value.trim();

    // Lenguaje de destino
    const targetLang = document.querySelector("#targetLang").value;

    if(!text) return false;

    // Meter el mensaje del usuario a la caja de mensajes
    const userMessage = document.createElement("div");
    userMessage.className = "chat__message chat__message--user";
    userMessage.textContent = text;

    const messagesContainer = document.querySelector(".chat__messages");
    messagesContainer.appendChild(userMessage);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    // Peticion ajax al backend
    try{
        const response = await fetch("/api/traducir", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({
                text,
                targetLang
            })
        });
        const data = await response.json();

        //alert(data.translatedText);

        // Agregaré el mensaje de la IA al chat
        const aiMessage = document.createElement("div");
        aiMessage.className = "chat__message chat__message--bot";
        aiMessage.textContent = data.translatedText;

        messagesContainer.appendChild(aiMessage);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;  
    }catch(error){
        console.log("Error:", error);
    }

    // Vaciar el input de tipo texto
    inputText.value = "";
});