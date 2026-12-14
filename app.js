
const $ = id => document.getElementById(id);
const chat = $("chat");

let settings = {
  name: "Sir",
  lang: "en-US",
  apiKey: ""
};

try {
  settings = {
    ...settings,
    ...JSON.parse(localStorage.getItem("jarvisSettings") || "{}")
  };
} catch {}

function addBubble(who, text) {
  const d = document.createElement("div");
  d.className = "bubble " + (who === "YOU" ? "user" : "jarvis");

  const b = document.createElement("b");
  b.textContent = who;

  const p = document.createElement("p");
  p.textContent = text;

  d.append(b, p);
  chat.append(d);
  chat.scrollTop = chat.scrollHeight;
}

function setStatus(s, sub = "") {
  $("status").textContent = s;
  $("substatus").textContent = sub;
}

function speak(text) {
  if (!("speechSynthesis" in window)) return;

  speechSynthesis.cancel();

  const u = new SpeechSynthesisUtterance(text);
  u.lang = settings.lang;
  u.rate = 0.96;
  speechSynthesis.speak(u);
}

function localAnswer(q) {
  const s = q.toLowerCase().trim();

  if (/\b(time|समय|टाइम)\b/.test(s)) {
    return "The time is " +
      new Intl.DateTimeFormat(undefined, {
        hour: "numeric",
        minute: "2-digit"
      }).format(new Date());
  }

  if (/\b(date|today|तारीख|आज की तारीख)\b/.test(s)) {
    return "Today is " +
      new Intl.DateTimeFormat(undefined, {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
      }).format(new Date());
  }

  if (s.includes("open youtube") || s.includes("youtube kholo")) {
    window.open("https://www.youtube.com/", "_blank");
    return "Opening YouTube.";
  }

  if (s.includes("open google") || s.includes("google kholo")) {
    window.open("https://www.google.com/", "_blank");
    return "Opening Google.";
  }

  if (
    s.startsWith("search ") ||
    s.startsWith("search for ") ||
    s.startsWith("google ")
  ) {
    const term = s.replace(/^(search for|search|google)\s*/, "");
    window.open(
      "https://www.google.com/search?q=" + encodeURIComponent(term),
      "_blank"
    );
    return "Searching Google for " + term;
  }

  if (
    s.includes("who are you") ||
    s.includes("tum kaun")
  ) {
    return "I am JARVIS, your personal AI assistant. How can I help you?";
  }

  if (
    s === "hello" ||
    s === "hi" ||
    s.includes("namaste")
  ) {
    return "Hello! I am online. How can I help you?";
  }

  return null;
}

async function askAI(q) {
  if (!settings.apiKey) {
    throw new Error("API key missing. Open Settings and add your Gemini API key.");
  }

  const model = "gemini-3.8-flash";

  const url =
    "https://generativelanguage.googleapis.com/v1beta/models/" +
    model +
    ":generateContent";

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": settings.apiKey
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{
          text:
            "You are JARVIS, an intelligent personal AI assistant. " +
            "Address the user politely as " + settings.name + ". " +
            "Answer the actual question directly. " +
            "Do not repeat your introduction unless asked. " +
            "Reply in the same language as the user's message. " +
            "Keep answers useful, clear and concise."
        }]
      },
      contents: [{
        role: "user",
        parts: [{ text: q }]
      }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 1024
      }
    })
  });

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("Invalid response from Gemini server.");
  }

  if (!response.ok) {
    throw new Error(
      data.error?.message ||
      "Gemini request failed. HTTP " + response.status
    );
  }

  const answer = data.candidates?.[0]?.content?.parts
    ?.map(part => part.text || "")
    .join("")
    .trim();

  if (!answer) {
    throw new Error("Gemini returned an empty response.");
  }

  return answer;
}

async function handle(q) {
  q = q.trim();
  if (!q) return;

  addBubble("YOU", q);
  $("message").value = "";

  setStatus("PROCESSING", "JARVIS is thinking...");

  try {
    let answer = localAnswer(q);

    if (!answer) {
      answer = await askAI(q);
    }

    addBubble("JARVIS", answer);
    speak(answer);

    setStatus("SYSTEM READY", "Ready for your next command");

  } catch (e) {
    const message = e.message || "Unknown error";

    addBubble(
      "JARVIS",
      "AI connection problem: " + message
    );

    setStatus("CONNECTION ISSUE", message);
  }
}

$("sendBtn").addEventListener("click", () => {
  handle($("message").value);
});

$("message").addEventListener("keydown", e => {
  if (e.key === "Enter") {
    handle($("message").value);
  }
});

document.querySelectorAll("[data-q]").forEach(b => {
  b.addEventListener("click", () => handle(b.dataset.q));
});

$("settingsBtn").addEventListener("click", () => {
  $("userName").value = settings.name;
  $("lang").value = settings.lang;
  $("apiKey").value = settings.apiKey;
  $("settings").showModal();
});

$("saveSettings").addEventListener("click", () => {
  settings = {
    name: $("userName").value.trim() || "Sir",
    lang: $("lang").value,
    apiKey: $("apiKey").value.trim()
  };

  localStorage.setItem(
    "jarvisSettings",
    JSON.stringify(settings)
  );

  setStatus("SETTINGS SAVED", "JARVIS is configured");
});

$("clearKey").addEventListener("click", () => {
  $("apiKey").value = "";
  settings.apiKey = "";

  localStorage.setItem(
    "jarvisSettings",
    JSON.stringify(settings)
  );
});

let recognition = null;
let listening = false;

const SpeechRecognition =
  window.SpeechRecognition ||
  window.webkitSpeechRecognition;

if (SpeechRecognition) {
  recognition = new SpeechRecognition();

  recognition.lang = settings.lang;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = e => {
    const heard = e.results[0][0].transcript;
    handle(heard);
  };

  recognition.onerror = e => {
    setStatus(
      "VOICE ERROR",
      e.error === "not-allowed"
        ? "Allow microphone access"
        : e.error
    );
  };

  recognition.onend = () => {
    listening = false;
    $("micBtn").classList.remove("listening");
  };
}

$("micBtn").addEventListener("click", () => {
  if (!recognition) {
    addBubble(
      "JARVIS",
      "Voice recognition is not supported. Try Chrome on Android."
    );
    return;
  }

  if (listening) {
    recognition.stop();
    return;
  }

  recognition.lang = settings.lang;
  listening = true;

  $("micBtn").classList.add("listening");
  setStatus("LISTENING", "Speak now");

  try {
    recognition.start();
  } catch (e) {
    listening = false;
    $("micBtn").classList.remove("listening");
    setStatus("VOICE ERROR", e.message);
  }
});

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
