import { io } from "socket.io-client";

const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIwNGU3NWQyMC1mN2E2LTRhNGQtODY1ZS03NTgwNjhmYzViM2UiLCJlbWFpbCI6IjI0MTcwMTQyQHV0dGNhbXB1cy5lZHUubXgiLCJyb2xfaWQiOjIsImlhdCI6MTc5NjM2NjMxMCwiZXhwIjoxNzk2MzY5OTEwfQ.OZxwQbRFM4Zl3HGPdMD1MYpLms__7iBaO35qvTxSkiI";
const chatId = "23f59151-5551-4c04-ba54-9b1ac1a2b8e9";

const socket = io("http://localhost:8000/chats", { auth: { token } });

socket.on("connect", () => console.log("Conectado"));

socket.on("chats:conectado", () => {
  socket.emit("chat:unirse", { chat_id: chatId }, (ack) =>
    console.log("unirse:", ack),
  );

  setTimeout(() => {
    socket.emit(
      "chat:mensaje",
      { chat_id: chatId, contenido: "Hola por WebSocket" },
      (ack) => console.log("ack mensaje:", ack),
    );
  }, 500);
});

socket.on("chat:mensaje", (mensaje) => {
  console.log("RECIBIDO:", mensaje);
});

socket.on("chat:actualizado", (data) => {
  console.log("chat actualizado:", data.chat_id);
});

socket.on("chats:error", (error) => console.log("Error:", error));