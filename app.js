import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes.js";
import { verifyToken } from "./middleware/authMiddleware.js";


dotenv.config();
const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// View Engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Routes
app.use("/auth", authRoutes);

app.get("/", (req, res) => res.render("signup"));
app.get("/login", (req, res) => res.render("login"));
app.get("/productListing", verifyToken, (req, res) => {
  res.render("productListing", { email: req.user.email });
});

// Server
app.listen(3000, () => console.log("Server running on http://localhost:3000"));
