// ===============================
// MONTANA M24 - SISTEMA BASE
// Frontend (React) + Backend (Node.js Express)
// ===============================

// ===============================
// 1. FRONTEND (React)
// ===============================

import { useState } from "react";

export default function App() {
  const [email, setEmail] = useState("");

  return (
    <div className="min-h-screen bg-black text-red-500 flex flex-col items-center justify-center">
      <h1 className="text-4xl font-bold mb-2">MONTANA M24</h1>
      <p className="mb-6">Entra al mundo</p>

      <div className="bg-gray-900 p-6 rounded-2xl shadow-lg w-80">
        <input
          className="w-full p-2 mb-3 bg-black border border-red-500"
          placeholder="Usuario"
        />
        <input
          className="w-full p-2 mb-3 bg-black border border-red-500"
          placeholder="Contraseña"
          type="password"
        />
        <input
          className="w-full p-2 mb-3 bg-black border border-red-500"
          placeholder="KEY M24"
        />

        <button className="w-full bg-red-600 p-2 rounded-xl mb-3">
          Login
        </button>

        <button
          className="w-full bg-red-800 p-2 rounded-xl"
          onClick={() => window.open("https://pay.hotmart.com/TU-LINK")}
        >
          Comprar licencia
        </button>
      </div>
    </div>
  );
}

// ===============================
// 2. BACKEND (Node.js)
// ===============================

// server.js

const express = require("express");
const app = express();
app.use(express.json());

let users = [];
let keys = [];

// Crear usuario
app.post("/create-user", (req, res) => {
  const { username, password } = req.body;
  users.push({ username, password });
  res.send("Usuario creado");
});

// Generar KEY
app.post("/generate-key", (req, res) => {
  const key = "M24-" + Math.random().toString(36).substring(2, 8);
  keys.push({ key, active: true });
  res.json({ key });
});

// Login
app.post("/login", (req, res) => {
  const { username, password, key } = req.body;

  const user = users.find(
    (u) => u.username === username && u.password === password
  );

  const validKey = keys.find((k) => k.key === key && k.active);

  if (user && validKey) {
    res.send("Acceso permitido");
  } else {
    res.status(401).send("Acceso denegado");
  }
});

app.listen(3000, () => console.log("Servidor corriendo en puerto 3000"));

// ===============================
// 3. ELECTRON (APP ESCRITORIO)
// ===============================

// main.js

const { app: electronApp, BrowserWindow } = require("electron");

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
  });

  win.loadURL("http://localhost:3000");
}

electronApp.whenReady().then(createWindow);

// ===============================
// 4. INSTRUCCIONES
// ===============================

// 1. Instalar Node.js
// 2. npm init -y
// 3. npm install express
// 4. node server.js
// 5. npm install electron
// 6. npx electron .

// ===============================
// 5. PANEL ADMIN (FRONTEND REACT)
// ===============================

export function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [generatedKey, setGeneratedKey] = useState("");

  const createUser = async () => {
    await fetch("http://localhost:3000/create-user", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    alert("Usuario creado");
  };

  const generateKey = async () => {
    const res = await fetch("http://localhost:3000/generate-key", {
      method: "POST",
    });
    const data = await res.json();
    setGeneratedKey(data.key);
  };

  return (
    <div className="min-h-screen bg-black text-red-500 p-6">
      <h2 className="text-3xl mb-4">Panel Admin - MONTANA M24</h2>

      <div className="bg-gray-900 p-4 rounded-xl mb-6">
        <h3>Crear Usuario</h3>
        <input
          placeholder="Usuario"
          className="block mb-2 p-2 bg-black border border-red-500"
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          placeholder="Contraseña"
          type="password"
          className="block mb-2 p-2 bg-black border border-red-500"
          onChange={(e) => setPassword(e.target.value)}
        />
        <button onClick={createUser} className="bg-red-600 p-2 rounded">
          Crear Usuario
        </button>
      </div>

      <div className="bg-gray-900 p-4 rounded-xl">
        <h3>Generar KEY M24</h3>
        <button onClick={generateKey} className="bg-red-600 p-2 rounded">
          Generar KEY
        </button>
        {generatedKey && (
          <p className="mt-2">KEY: {generatedKey}</p>
        )}
      </div>
    </div>
  );
}

// ===============================
// 6. BACKEND MEJORADO (ELIMINAR USUARIO)
// ===============================

app.delete("/delete-user/:username", (req, res) => {
  const { username } = req.params;
  users = users.filter((u) => u.username !== username);
  res.send("Usuario eliminado");
});

// ===============================
// 7. BASE DE DATOS REAL (MONGODB)
// ===============================

// Instalar:
// npm install mongoose

const mongoose = require("mongoose");

mongoose.connect("mongodb://127.0.0.1:27017/montana_m24", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// MODELOS
const UserSchema = new mongoose.Schema({
  username: String,
  password: String,
});

const KeySchema = new mongoose.Schema({
  key: String,
  active: Boolean,
});

const User = mongoose.model("User", UserSchema);
const Key = mongoose.model("Key", KeySchema);

// ===============================
// ACTUALIZAR ENDPOINTS
// ===============================

// Crear usuario
app.post("/create-user", async (req, res) => {
  const { username, password } = req.body;
  const newUser = new User({ username, password });
  await newUser.save();
  res.send("Usuario guardado en DB");
});

// Generar KEY
app.post("/generate-key", async (req, res) => {
  const keyValue = "M24-" + Math.random().toString(36).substring(2, 8);
  const newKey = new Key({ key: keyValue, active: true });
  await newKey.save();
  res.json({ key: keyValue });
});

// Login
app.post("/login", async (req, res) => {
  const { username, password, key } = req.body;

  const user = await User.findOne({ username, password });
  const validKey = await Key.findOne({ key, active: true });

  if (user && validKey) {
    res.send("Acceso permitido");
  } else {
    res.status(401).send("Acceso denegado");
  }
});

// Eliminar usuario
app.delete("/delete-user/:username", async (req, res) => {
  await User.deleteOne({ username: req.params.username });
  res.send("Usuario eliminado de DB");
});

// ===============================
// 8. CONFIGURAR HOTMART DESDE PANEL
// ===============================

const ConfigSchema = new mongoose.Schema({
  hotmartLink: String,
});

const Config = mongoose.model("Config", ConfigSchema);

app.post("/set-hotmart", async (req, res) => {
  const { link } = req.body;
  let config = await Config.findOne();

  if (!config) {
    config = new Config({ hotmartLink: link });
  } else {
    config.hotmartLink = link;
  }

  await config.save();
  res.send("Link de Hotmart guardado");
});

app.get("/get-hotmart", async (req, res) => {
  const config = await Config.findOne();
  res.json({ link: config?.hotmartLink || "" });
});

// ===============================
// 9. VER USUARIOS
// ===============================

app.get("/users", async (req, res) => {
  const allUsers = await User.find();
  res.json(allUsers);
});

// ===============================
// 10. ACTIVAR / DESACTIVAR KEYS
// ===============================

app.post("/deactivate-key", async (req, res) => {
  const { key } = req.body;
  await Key.updateOne({ key }, { active: false });
  res.send("Key desactivada");
});

app.post("/activate-key", async (req, res) => {
  const { key } = req.body;
  await Key.updateOne({ key }, { active: true });
  res.send("Key activada");
});

// ===============================
// 11. PANEL ADMIN AVANZADO (FRONTEND)
// ===============================

export function AdminAdvanced() {
  const [users, setUsers] = useState([]);
  const [hotmart, setHotmart] = useState("");

  const loadUsers = async () => {
    const res = await fetch("http://localhost:3000/users");
    const data = await res.json();
    setUsers(data);
  };

  const saveHotmart = async () => {
    await fetch("http://localhost:3000/set-hotmart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ link: hotmart }),
    });
    alert("Link guardado");
  };

  return (
    <div className="p-6 bg-black text-red-500 min-h-screen">
      <h2 className="text-3xl mb-4">Panel Avanzado</h2>

      <div className="mb-6">
        <h3>Configurar Hotmart</h3>
        <input
          className="p-2 bg-black border border-red-500 mr-2"
          placeholder="Link Hotmart"
          onChange={(e) => setHotmart(e.target.value)}
        />
        <button onClick={saveHotmart} className="bg-red-600 p-2">
          Guardar
        </button>
      </div>

      <div>
        <h3>Usuarios</h3>
        <button onClick={loadUsers} className="bg-red-600 p-2 mb-2">
          Cargar usuarios
        </button>

        {users.map((u, i) => (
          <div key={i} className="border border-red-500 p-2 mb-2">
            {u.username}
          </div>
        ))}
      </div>
    </div>
  );
}

// ===============================
// FIN SISTEMA COMPLETO PRO
// ===============================
