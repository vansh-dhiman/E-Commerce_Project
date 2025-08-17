import fs from "fs/promises";
import path from "path";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const filepath = path.join(__dirname, "..", "users.json");

// ✅ Signup Controller
export async function signup(req, res) {
  try {
    const { name, email, password } = req.body;
    console.log("Signup request body:", req.body);  // 👈 check kya data aa raha hai

    // users.json read karo
    let filedata = "[]";
    try {
      filedata = await fs.readFile(filepath, "utf8");
      if (!filedata.trim()) filedata = "[]";
    } catch (err) {
      if (err.code !== "ENOENT") throw err;
    }

    let users = JSON.parse(filedata);

    // Email duplicate check
    const ifExist = users.find(u => u.email === email);
    if (ifExist) {
      return res.status(400).json({ message: "Email already exists" });
    }

    // Password hash
    const hashedPassword = await bcrypt.hash(password, 10);

    // Verification token (JWT)
    const token = jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: "10m" });

    // New user object
    const newUser = {
      name,
      email,
      password: hashedPassword,
      isVerified: false,
      verificationToken: token
    };

    users.push(newUser);
    await fs.writeFile(filepath, JSON.stringify(users, null, 2));

    // Nodemailer setup
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    const verifyLink = `http://localhost:3000/auth/verify?token=${token}`;

    await transporter.sendMail({
      from: `"E-Commerce App" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Verify your email",
      html: `<p>Hello ${name},</p>
             <p>Click below to verify your email:</p>
             <a href="${verifyLink}">${verifyLink}</a>`
    });

    res.status(200).json({ message: "Signup successful! Check your email for verification link." });
  } catch (err) {
    console.log("Signup error:", err);
    res.status(500).json({ message: "Server error",error: err.message });
  }
}

// ✅ Verify Email
export async function verifyEmail(req, res) {
  try {
    const { token } = req.query;
    if (!token) return res.status(400).send("Invalid token");

    let filedata = await fs.readFile(filepath, "utf8");
    let users = JSON.parse(filedata);

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = users.find(u => u.email === decoded.email);

    if (!user) return res.status(400).send("User not found");
    if (user.isVerified) return res.send("Email already verified");
    if (user.verificationToken !== token) return res.status(400).send("Invalid or expired token");

    user.isVerified = true;
    user.verificationToken = null;

    await fs.writeFile(filepath, JSON.stringify(users, null, 2));

    res.redirect("/productListing");
  } catch (err) {
    console.log("Verify error:", err);
    res.status(500).send("Invalid or expired token");
  }
}
