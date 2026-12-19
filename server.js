const express=require("express");
const app=express();
const dotenv=require("dotenv");
dotenv.config();
const cors=require("cors")
const signuprouter=require("./router/routers")
// db connection
const connectDB=require("./config/db");
// Database connection is awaited before listening.
// middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
const allowedOrigins = new Set(
  (process.env.ALLOWED_ORIGINS || process.env.FRONTEND_URL || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
);
if (process.env.NODE_ENV !== 'production') {
  ['http://localhost:3000', 'http://localhost:5173', 'http://127.0.0.1:3000']
    .forEach((origin) => allowedOrigins.add(origin));
}
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(new Error('Origin is not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-admin-key'],
  credentials: true
}));
// routes
app.use("/auth",signuprouter);



// server
const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not configured');
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
      throw new Error('JWT_SECRET must be configured with at least 32 characters');
    }
    await connectDB();
    app.listen(PORT, () => console.log(`E-Volve API is running on port ${PORT}`));
  } catch (error) {
    console.error('Startup failed:', error.message);
    process.exit(1);
  }
}
startServer();