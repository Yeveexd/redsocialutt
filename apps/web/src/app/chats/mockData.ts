import type { Chat } from "./types";

export const usuarioActual = {
    nombre: "Angel Dominguez",
    iniciales: "AD",
};

export const mockChats: Chat[] = [
    {
        id: "1",
        usuarioId: "2",
        nombre: "Laura Torres",
        username: "laura.torres",
        ultimoMensaje: "Nos vemos en el laboratorio a las 3 ",
        horaUltimoMensaje: "10:42",
        noLeidos: 2,
        enLinea: true,
        mensajes: [
            { id: "m1", texto: "Hola 👋", hora: "10:30", esPropio: false },
            { id: "m2", texto: "Hola, cómo vas con el proyecto?", hora: "10:31", esPropio: true, estado: "leido" },
            { id: "m3", texto: "Voy atrasada jajaja, 3 proyectos encima", hora: "10:33", esPropio: false },
            { id: "m4", texto: "Igual yo, pero con fe salimos 💪", hora: "10:35", esPropio: true, estado: "leido" },
            { id: "m5", texto: "Jaja así se habla", hora: "10:40", esPropio: false },
            { id: "m6", texto: "Nos vemos en el laboratorio a las 3 ", hora: "10:42", esPropio: false },
        ],
    },
    {
        id: "2",
        usuarioId: "3",
        nombre: "Carlos Dávila",
        username: "carlos.davila",
        ultimoMensaje: "Ya subí los cambios al repo",
        horaUltimoMensaje: "09:15",
        noLeidos: 0,
        enLinea: false,
        mensajes: [
            { id: "m1", texto: "Carlos, ¿me pasas la rama del backend?", hora: "09:00", esPropio: true, estado: "leido" },
            { id: "m2", texto: "Claro, ya la subí a main", hora: "09:10", esPropio: false },
            { id: "m3", texto: "Ya subí los cambios al repo", hora: "09:15", esPropio: false },
        ],
    },
    {
        id: "3",
        usuarioId: "4",
        nombre: "Ana López",
        username: "ana.lopez",
        ultimoMensaje: "Gracias por la ayuda con el login 🙏",
        horaUltimoMensaje: "Ayer",
        noLeidos: 1,
        enLinea: true,
        mensajes: [
            { id: "m1", texto: "¿Me ayudas con el formulario de registro?", hora: "18:00", esPropio: false },
            { id: "m2", texto: "Claro, ya te paso el código", hora: "18:05", esPropio: true, estado: "leido" },
            { id: "m3", texto: "Gracias por la ayuda con el login 🙏", hora: "18:30", esPropio: false },
        ],
    },
    {
        id: "4",
        usuarioId: "5",
        nombre: "Joel Cabrales",
        username: "joel.cabrales",
        ultimoMensaje: "¿Vas a la feria UTT?",
        horaUltimoMensaje: "Lun",
        noLeidos: 0,
        enLinea: false,
        mensajes: [
            { id: "m1", texto: "¿Vas a la feria UTT?", hora: "12:00", esPropio: false },
            { id: "m2", texto: "Obvio, ahí nos vemos", hora: "12:15", esPropio: true, estado: "leido" },
        ],
    },
];