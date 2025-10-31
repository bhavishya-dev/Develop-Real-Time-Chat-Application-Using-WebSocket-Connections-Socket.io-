// server.js
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.get("/", (req, res) => {
  res.send(`
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Real-Time Chat App</title>
    <style>
      body {
        font-family: Arial, sans-serif;
        background: #f0f2f5;
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 20px;
      }
      #chat-box {
        width: 90%;
        max-width: 600px;
        height: 400px;
        background: #fff;
        border: 1px solid #ccc;
        border-radius: 8px;
        overflow-y: auto;
        padding: 10px;
        margin-bottom: 10px;
      }
      #chat-box p {
        margin: 6px 0;
      }
      .system {
        color: #888;
        font-style: italic;
      }
      form {
        display: flex;
        gap: 10px;
      }
      input {
        padding: 8px;
        border: 1px solid #aaa;
        border-radius: 4px;
      }
      #name, #message {
        flex: 1;
      }
      button {
        padding: 8px 16px;
        background: #007bff;
        color: #fff;
        border: none;
        border-radius: 4px;
        cursor: pointer;
      }
      button:hover {
        background: #0056b3;
      }
    </style>
  </head>
  <body>
    <h2>💬 Real-Time Chat App (Socket.io)</h2>
    <div id="chat-box"></div>
    <form id="chat-form">
      <input id="name" placeholder="Enter your name" required />
      <input id="message" placeholder="Type message..." required autocomplete="off" />
      <button type="submit">Send</button>
    </form>

    <script src="https://cdn.socket.io/4.7.2/socket.io.min.js"></script>
    <script>
      const socket = io();
      const chatBox = document.getElementById('chat-box');
      const form = document.getElementById('chat-form');
      const nameInput = document.getElementById('name');
      const messageInput = document.getElementById('message');

      // Display messages
      function addMessage(text, className = '') {
        const p = document.createElement('p');
        if (className) p.classList.add(className);
        p.textContent = text;
        chatBox.appendChild(p);
        chatBox.scrollTop = chatBox.scrollHeight;
      }

      socket.on('connect', () => {
        addMessage('✅ Connected to server', 'system');
      });

      socket.on('disconnect', () => {
        addMessage('❌ Disconnected from server', 'system');
      });

      socket.on('chatMessage', (data) => {
        addMessage(\`\${data.name}: \${data.message}\`);
      });

      socket.on('systemMessage', (msg) => {
        addMessage(msg, 'system');
      });

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = nameInput.value.trim() || 'Anonymous';
        const message = messageInput.value.trim();
        if (!message) return;
        socket.emit('chatMessage', { name, message });
        messageInput.value = '';
      });
    </script>
  </body>
  </html>
  `);
});

io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);
  socket.broadcast.emit("systemMessage", "A new user joined the chat");

  socket.on("chatMessage", (data) => {
    io.emit("chatMessage", data);
  });

  socket.on("disconnect", () => {
    console.log("A user disconnected:", socket.id);
    io.emit("systemMessage", "A user left the chat");
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
