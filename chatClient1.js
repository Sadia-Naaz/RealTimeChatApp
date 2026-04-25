// ─── chatClient1.js ──────────────────────────────────────────
const sendBtn = document.getElementById("send-btn");
const sendTo  = document.getElementById("to");
const chat    = document.getElementById("chat");
const msg     = document.getElementById("message");

// Declared outside so ALL functions can share them
let ws;
let username;

document.getElementById("join-btn").addEventListener("click", join);

function join() {
  // ✅ Bug fix 1 — validate BEFORE connecting
  username = document.getElementById("username").value.trim();
  if (!username) {
    alert("Please enter a username!");
    return;   // stop — don't open a WebSocket
  }

  // Prevent double-joining
  if (ws && ws.readyState === WebSocket.OPEN) {
    alert("Already connected!");
    return;
  }

  ws = new WebSocket("ws://localhost:3000");

  ws.onopen = () => {
    // Tell server our username so it can register us in users Map
    ws.send(JSON.stringify({
      type: "join",
      username: username
    }));
    document.getElementById("join-btn").disabled = true;
    document.getElementById("username").disabled = true;
  };

  ws.onmessage = (event) => {
    const message = JSON.parse(event.data);
    console.log(`Received: ${message.text} from ${message.from}`);

    // ✅ Bug fix 3 — handle system messages separately
    if (message.from === "System") {
      appendMessage("system", `⚠️ ${message.text}`);
    } else {
      appendMessage("chat", `${message.from}: ${message.text}`);
    }
  };

  ws.onclose = () => {
    appendMessage("system", "Disconnected from server");
    document.getElementById("join-btn").disabled = false;
    document.getElementById("username").disabled = false;
  };

  ws.onerror = () => {
    appendMessage("system", "Connection error");
  };
}

function sendPrivateMessage() {
  if (!ws || ws.readyState !== WebSocket.OPEN) {
    alert("Connect first!");
    return;
  }

  const recipient = sendTo.value.trim();
  const text = msg.value.trim();

  if (!recipient) { alert("Enter a recipient!"); return; }
  if (!text)      { alert("Enter a message!");   return; }

  ws.send(JSON.stringify({
    type: "private",
    from: username,
    to: recipient,
    text: text
  }));

  // ✅ Bug fix 2 — clear input after sending
  msg.value = "";
  msg.focus();
}

sendBtn.addEventListener("click", sendPrivateMessage);
msg.addEventListener("keydown", (e) => {
  if (e.key === "Enter") sendPrivateMessage();
});

// ── Helper ───────────────────────────────────────────────────
function appendMessage(type, text) {
  const p = document.createElement("p");
  p.textContent = text;
  p.style.cssText = type === "system"
    ? "color:gray;font-style:italic;font-size:12px"
    : "margin:4px 0;font-size:14px";
  chat.appendChild(p);
  chat.scrollTop = chat.scrollHeight;
}
