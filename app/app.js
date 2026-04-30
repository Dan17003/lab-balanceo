const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const os = require("os");

const app = express();
app.use(express.json());

const PORT = 3000;
const SECRET = "123";

let users = [];
let products = [];

// REGISTER
app.post("/register", async (req, res) => {
  const { username, password } = req.body;

  const hash = await bcrypt.hash(password, 10);
  users.push({ username, password: hash });

  res.json({ msg: "Registrado correctamente" });
});

// LOGIN
app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  const user = users.find(u => u.username === username);
  if (!user) return res.status(404).json({ msg: "Usuario no existe" });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ msg: "Contraseña incorrecta" });

  const token = jwt.sign({ username }, SECRET);
  res.json({ token });
});

// AUTH
function auth(req, res, next) {
  const token = req.headers["authorization"];
  if (!token) return res.status(403).json({ msg: "Token requerido" });

  jwt.verify(token, SECRET, (err) => {
    if (err) return res.status(403).json({ msg: "Token inválido" });
    next();
  });
}

// CRUD
app.get("/productos", auth, (req, res) => {
  res.json(products);
});

app.post("/productos", auth, (req, res) => {
  products.push(req.body);
  res.json({ msg: "Producto agregado" });
});

app.put("/productos/:id", auth, (req, res) => {
  products[req.params.id] = req.body;
  res.json({ msg: "Producto actualizado" });
});

app.delete("/productos/:id", auth, (req, res) => {
  products.splice(req.params.id, 1);
  res.json({ msg: "Producto eliminado" });
});

// ROOT (para ver balanceo)
const serverName = process.env.SERVER_NAME || os.hostname();

app.get("/", (req, res) => {
  res.json({
    servidor: serverName
  });
});

app.listen(PORT, () => {
  console.log("Running on", PORT);
});