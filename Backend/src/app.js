const express = require("express")
const cookieParser = require("cookie-parser")
const cors = require("cors")
const multer = require("multer")
const rateLimit = require("express-rate-limit")

const app = express()

app.set("trust proxy", 1)

const allowedOrigins = [
    "http://localhost:5173",
    "https://preppilot-ai1.vercel.app",
    process.env.CLIENT_URL
].filter(Boolean)

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many authentication attempts. Please try again later." }
})

const interviewLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many requests. Please slow down and try again shortly." }
})

app.use(express.json())
app.use(cookieParser())
app.use(cors({
    origin: allowedOrigins,
    credentials: true
}))

app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" })
})

/* require all the routes here */
const authRouter = require("./routes/auth.routes")
const interviewRouter = require("./routes/interview.routes")


/* using all the routes here */
app.use("/api/auth/login", authLimiter)
app.use("/api/auth/register", authLimiter)
app.use("/api/auth", authRouter)
app.use("/api/interview", interviewLimiter, interviewRouter)

app.use((err, _req, res, _next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({ message: "File too large. Maximum allowed size is 3MB." })
        }
        return res.status(400).json({ message: err.message })
    }

    res.status(err.statusCode || 500).json({
        message: err.message || "Internal server error."
    })
})

module.exports = app