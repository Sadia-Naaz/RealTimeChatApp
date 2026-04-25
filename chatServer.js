// ─── server.js ───────────────────────────────────────────────
const { WebSocketServer } = require("ws");

const wss = new WebSocketServer({ port: 3000 });
const users = new Map();   // username → socket

console.log("Server running on ws://localhost:3000");

wss.on("connection", (clientSocket) => {

  clientSocket.on("message", (data) => {
    const msg = JSON.parse(data.toString());

    // ── JOIN ─────────────────────────────────────────────────
    if (msg.type === "join") {
      users.set(msg.username, clientSocket);
      clientSocket.username = msg.username;
      console.log(`${msg.username} connected. Online: ${users.size}`);

      // Confirm join to the client
      clientSocket.send(JSON.stringify({
        from: "System",
        text: `Welcome ${msg.username}! You are now online.`
      }));
    }

    // ── PRIVATE MESSAGE ──────────────────────────────────────
    if (msg.type === "private") {
      const target = users.get(msg.to);

      if (target && target.readyState === 1) {
        // Send to recipient
        target.send(JSON.stringify({
          from: msg.from,
          text: msg.text
        }));
        // ✅ Echo back to sender so they see it in their own chat
        clientSocket.send(JSON.stringify({
          from: "You",
          text: `(to ${msg.to}): ${msg.text}`
        }));
      } else {
        // ✅ Tell sender the user is not online
        clientSocket.send(JSON.stringify({
          from: "System",
          text: `User "${msg.to}" is not online`
        }));
      }
    }
  });

  // ── DISCONNECT ───────────────────────────────────────────
  clientSocket.on("close", () => {
    if (clientSocket.username) {
      users.delete(clientSocket.username);
      console.log(`${clientSocket.username} disconnected. Online: ${users.size}`);
    }
  });
});