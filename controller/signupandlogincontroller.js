const signupmodel = require("../model/signupmodel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// ================= SIGNUP =================
async function signup(req, res) {
  try {
    const { name, email, password } = req.body || {};
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (typeof name !== 'string' || name.trim().length < 3 || name.trim().length > 50 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
        typeof password !== 'string' || password.length < 12 || password.length > 128) {
      return res.status(400).json({ message: "Provide a valid name, email, and password of 12–128 characters" });
    }

    const existingUser = await signupmodel.findOne({ email: normalizedEmail });
    if (existingUser) return res.status(409).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = await signupmodel.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not configured");
    const token = jwt.sign(
      { id: newUser._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(201).json({
      message: "User registered successfully",
      token,
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "User already exists" });
    }

console.log(error);
return res.status(500).json({ message: error.message });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body || {};
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!normalizedEmail || typeof password !== 'string' || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await signupmodel
      .findOne({ email: normalizedEmail })
      .select("+password");   // 🔥 THIS IS IMPORTANT

    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not configured");
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      message: "Login successful",
      token,
    });

  } catch (error) {
    console.error("Login failed:", error.message);
    return res.status(500).json({ message: "Unable to log in" });
  }
}
async function getAllDetails(req, res) {
  try {
   const users = await signupmodel
      .find()
      .select('name email createdAt')
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json(users);
  }
  catch (error) {
    console.error("Admin detail fetch failed:", error.message);
    return res.status(500).json({ message: "Unable to fetch user records" });
  }
}

module.exports = { signup, login, getAllDetails };