const $ = id => document.getElementById(id);
const chat = $("chat");
let settings = {name:"Sir",lang:"en-US",apiKey:""};
try { settings = {...settings,...JSON.parse(localStorage.getItem("jarvisSettings")||"{}")}; } catch {}
function addBubble(who,text){const d=document.createElement("div");d.className="bubble "+(who==="YOU"?"user":"jarvis");const b=document.createElement("b");b.textContent=who;const p=document.createElement("p");p.textContent=text;d.append(b,p);chat.append(d);chat.scrollTop=chat.scrollHeight;}
function setStatus(s,sub=""){ $("status").textContent=s; $("substatus").textContent=sub; }
function speak(text){if(!("speechSynthesis" in window))return; speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=settings.lang;u.rate=0.96;speechSynthesis.speak(u);}
function localAnswer(q){
 const s=q.toLowerCase().trim();
 if(/\b(time|समय|टाइम)\b/.test(s)) return "The time is "+new Intl.DateTimeFormat(undefined,{hour:"numeric",minute:"2-digit"}).format(new Date())+".";
 if(/\b(date|today|तारीख|आज की तारीख)\b/.test(s)) return "Today is "+new Intl.DateTimeFormat(undefined,{weekday:"long",year:"numeric",month:"long",day:"numeric"}).format(new Date())+".";
 if(s.includes("open youtube")||s.includes("youtube kholo")){window.open("https://www.youtube.com/","_blank");return "Opening YouTube, "+settings.name+".";}
 if(s.includes("open google")||s.includes("google kholo")){window.open("https://www.google.com/","_blank");return "Opening Google, "+settings.name+".";}
 if(s.startsWith("search ")||s.startsWith("search for ")||s.startsWith("google ")){let term=s.replace(/^(search for|search|google)\s*/,"");window.open("https://www.google.com/search?q="+encodeURIComponent(term),"_blank");return "Searching the web for "+term+".";}
 if(s.includes("who are you")||s.includes("tum kaun"))return "I am JARVIS, your personal assistant. I am ready to help, "+settings.name+".";
 if(s==="hello"||s==="hi"||s.includes("namaste"))return "Hello, "+settings.name+". All systems are ready.";
 return null;
}
async function askAI(q){
 if(!settings.apiKey)return "I can handle time, date and basic commands right now. To enable full AI answers, add a Gemini API key in Settings. You can also ask me to open Google or YouTube.";
 const url="https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key="+encodeURIComponent(settings.apiKey);
 const res=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({system_instruction:{parts:[{text:"You are JARVIS, a polite, intelligent assistant. Address the user as "+settings.name+". Reply in the language used by the user. Be concise and honest."}]},contents:[{parts:[{text:q}]}]})});
 const data=await res.json();if(!res.ok)throw new Error(data.error?.message||"AI request failed");
 return data.candidates?.[0]?.content?.parts?.map(x=>x.text||"").join("")||"I could not form a response.";
}
async function handle(q){
 q=q.trim();if(!q)return;addBubble("YOU",q);$("message").value="";setStatus("PROCESSING","Thinking…");
 try{let answer=localAnswer(q);if(!answer)answer=await askAI(q);addBubble("JARVIS",answer);speak(answer);setStatus("SYSTEM READY","Ready for your next command");}
 catch(e){addBubble("JARVIS","I couldn't connect to the AI service: "+e.message);setStatus("CONNECTION ISSUE","Check internet and API key");}
}
$("sendBtn").addEventListener("click",()=>handle($("message").value));
$("message").addEventListener("keydown",e=>{if(e.key==="Enter")handle($("message").value);});
document.querySelectorAll("[data-q]").forEach(b=>b.addEventListener("click",()=>handle(b.dataset.q)));
$("settingsBtn").addEventListener("click",()=>{ $("userName").value=settings.name;$("lang").value=settings.lang;$("apiKey").value=settings.apiKey;$("settings").showModal();});
$("saveSettings").addEventListener("click",()=>{settings={name:$("userName").value.trim()||"Sir",lang:$("lang").value,apiKey:$("apiKey").value.trim()};localStorage.setItem("jarvisSettings",JSON.stringify(settings));setStatus("SETTINGS SAVED","JARVIS is configured");});
$("clearKey").addEventListener("click",()=>{$("apiKey").value="";settings.apiKey="";localStorage.setItem("jarvisSettings",JSON.stringify(settings));});
let recognition=null,listening=false;
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
if(SpeechRecognition){recognition=new SpeechRecognition();recognition.lang=settings.lang;recognition.interimResults=false;recognition.maxAlternatives=1;recognition.onresult=e=>{const heard=e.results[0][0].transcript;handle(heard);};recognition.onerror=e=>{setStatus("VOICE ERROR",e.error==="not-allowed"?"Allow microphone access":"Try again");};recognition.onend=()=>{listening=false;$("micBtn").classList.remove("listening");};}
$("micBtn").addEventListener("click",()=>{if(!recognition){addBubble("JARVIS","Voice recognition is not supported in this browser. Try Chrome on Android.");return;}if(listening){recognition.stop();return;}recognition.lang=settings.lang;listening=true;$("micBtn").classList.add("listening");setStatus("LISTENING","Speak now");recognition.start();});
if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}
