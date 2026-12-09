import { io } from "socket.io-client";

const token =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIwNGU3NWQyMC1mN2E2LTRhNGQtODY1ZS03NTgwNjhmYzViM2UiLCJlbWFpbCI6IjI0MTcwMTQyQHV0dGNhbXB1cy5lZHUubXgiLCJyb2xfaWQiOjIsImlhdCI6MTc5NjM2NjMxMCwiZXhwIjoxNzk2MzY5OTEwfQ.OZxwQbRFM4Zl3HGPdMD1MYpLms__7iBaO35qvTxSkiI";

const socket = io("http://localhost:8000/announcements", {
  auth: { token },
});

socket.on("connect", () => console.log("Conectado"));
socket.on("avisos:conectado", (data) => console.log("Autenticado:", data));
socket.on("aviso:urgente", (aviso) => console.log("AVISO URGENTE:", aviso));
socket.on("aviso:publicado", (aviso) => console.log("Aviso:", aviso));
socket.on("avisos:error", (e) => console.log("Error:", e));
