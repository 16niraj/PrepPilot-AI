const path = require("path")
const multer = require("multer")

const ALLOWED_EXTENSIONS = new Set([ ".pdf", ".docx", ".txt", ".md" ])
const ALLOWED_MIMETYPES = new Set([
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
    "text/markdown"
])

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 3 * 1024 * 1024 // 3MB
    },
    fileFilter: (_req, file, cb) => {
        const ext = path.extname(file.originalname || "").toLowerCase()
        if (ALLOWED_EXTENSIONS.has(ext) || ALLOWED_MIMETYPES.has(file.mimetype)) {
            return cb(null, true)
        }
        const err = new Error("Unsupported file format. Please upload a PDF, DOCX, or TXT file.")
        err.statusCode = 400
        return cb(err)
    }
})


module.exports = upload
