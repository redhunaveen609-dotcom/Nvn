<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#061426">
<meta name="description" content="Your personal JARVIS voice assistant">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon.svg" type="image/svg+xml">
<title>J.A.R.V.I.S.</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<div class="app-shell">
  <header>
    <div class="brand"><span class="orb-mini"></span><div><div class="eyebrow">PERSONAL AI SYSTEM</div><h1>J.A.R.V.I.S.</h1></div></div>
    <button class="icon-btn" id="settingsBtn" aria-label="Settings">⚙</button>
  </header>
  <main>
    <section class="hero">
      <div class="reactor" id="reactor"><div class="ring r1"></div><div class="ring r2"></div><div class="ring r3"></div><div class="core"><span>J</span></div></div>
      <div class="status" id="status">SYSTEM READY</div>
      <div class="substatus" id="substatus">Tap the microphone or type a command</div>
    </section>
    <section class="chat" id="chat" aria-live="polite">
      <div class="bubble jarvis"><b>JARVIS</b><p>Good day. I am online. How may I assist you?</p></div>
    </section>
    <section class="composer">
      <button class="mic" id="micBtn" aria-label="Start voice input">🎙</button>
      <input id="message" autocomplete="off" placeholder="Ask JARVIS anything…" />
      <button class="send" id="sendBtn" aria-label="Send">➤</button>
    </section>
    <div class="quick">
      <button data-q="What time is it?">Time</button>
      <button data-q="What is today's date?">Date</button>
      <button data-q="Open YouTube">YouTube</button>
      <button data-q="Open Google">Google</button>
    </div>
    <footer>VOICE • ASSIST • CONTROL <span id="online">● READY</span></footer>
  </main>
</div>

<dialog id="settings">
  <form method="dialog" class="settings-card">
    <div class="settings-head"><div><div class="eyebrow">CONFIGURATION</div><h2>JARVIS Settings</h2></div><button class="icon-btn" value="cancel">✕</button></div>
    <label>Your preferred name<input id="userName" placeholder="Sir" maxlength="32"></label>
    <label>Assistant language<select id="lang"><option value="en-US">English</option><option value="hi-IN">Hindi</option><option value="en-IN">English (India)</option></select></label>
    <label>Gemini API key (optional)<input id="apiKey" type="password" placeholder="Paste your API key"></label>
    <p class="hint">The app works without a key for voice, time, date and basic commands. An AI key enables general questions. A key stored in this browser is not private—do not share this app or your key.</p>
    <button class="primary" id="saveSettings" value="save">Save settings</button>
    <button class="text-btn" id="clearKey" type="button">Clear saved API key</button>
  </form>
</dialog>
<script src="app.js"></script>
</body>
</html>
