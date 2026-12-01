const path = require("path")
const pdfParse = require("pdf-parse")
const mammoth = require("mammoth")
const { generateInterviewReport, generateResumePdf } = require("../services/ai.service")
const interviewReportModel = require("../models/interviewReport.model")


async function extractTextFromFile(file) {
    const ext = path.extname(file.originalname || "").toLowerCase()
    const mime = file.mimetype || ""

    if (ext === ".pdf" || mime === "application/pdf") {
        const parsed = await (new pdfParse.PDFParse(Uint8Array.from(file.buffer))).getText()
        return (parsed.text || "").trim()
    }

    if (
        ext === ".docx" ||
        mime === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
        const result = await mammoth.extractRawText({ buffer: file.buffer })
        return (result.value || "").trim()
    }

    if (ext === ".txt" || ext === ".md" || mime === "text/plain" || mime === "text/markdown") {
        return file.buffer.toString("utf-8").trim()
    }

    const err = new Error("Unsupported file format. Please upload a PDF, DOCX, or TXT file.")
    err.statusCode = 400
    throw err
}


/**
 * @description Controller to generate interview report based on user self description, resume and job description.
 */
async function generateInterViewReportController(req, res) {
    try {
        const resumeFile = req.files?.resume?.[0] || req.file
        const jdFile = req.files?.jobDescriptionFile?.[0]

        if (!resumeFile) {
            return res.status(400).json({
                message: "Resume file is required."
            })
        }

        const resumeText = await extractTextFromFile(resumeFile)
        if (!resumeText) {
            return res.status(400).json({
                message: "Could not extract readable text from the uploaded resume."
            })
        }

        const { selfDescription } = req.body
        const jobDescription = jdFile
            ? await extractTextFromFile(jdFile)
            : (req.body.jobDescription || "").trim()

        if (!jobDescription) {
            return res.status(400).json({
                message: "Job description is required."
            })
        }

        const interViewReportByAi = await generateInterviewReport({
            resume: resumeText,
            selfDescription,
            jobDescription
        })

        const interviewReport = await interviewReportModel.create({
            user: req.user.id,
            resume: resumeText,
            selfDescription,
            jobDescription,
            ...interViewReportByAi
        })

        res.status(201).json({
            message: "Interview report generated successfully.",
            interviewReport
        })
    } catch (err) {
        res.status(err.statusCode || 500).json({
            message: err.message || "Failed to generate interview report."
        })
    }
}

/**
 * @description Controller to get interview report by interviewId.
 */
async function getInterviewReportByIdController(req, res) {

    const { interviewId } = req.params

    const interviewReport = await interviewReportModel.findOne({ _id: interviewId, user: req.user.id })

    if (!interviewReport) {
        return res.status(404).json({
            message: "Interview report not found."
        })
    }

    res.status(200).json({
        message: "Interview report fetched successfully.",
        interviewReport
    })
}


/** 
 * @description Controller to get all interview reports of logged in user.
 */
async function getAllInterviewReportsController(req, res) {
    const interviewReports = await interviewReportModel.find({ user: req.user.id }).sort({ createdAt: -1 }).select("-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan")

    res.status(200).json({
        message: "Interview reports fetched successfully.",
        interviewReports
    })
}


/**
 * @description Controller to generate resume PDF based on user self description, resume and job description.
 */
async function generateResumePdfController(req, res) {
    try {
        // console.log("PDF route hit");

        const { interviewReportId } = req.params;

        const interviewReport = await interviewReportModel.findOne({
            _id: interviewReportId,
            user: req.user.id
        });

        if (!interviewReport) {
            return res.status(404).json({
                message: "Interview report not found."
            });
        }

        const { resume, jobDescription, selfDescription } = interviewReport;

        const pdfBuffer = await generateResumePdf({
            resume,
            jobDescription,
            selfDescription
        });

        res.set({
            "Content-Type": "application/pdf",
            "Content-Disposition":
                `attachment; filename=resume_${interviewReportId}.pdf`
        });

        res.send(pdfBuffer);

    } catch (err) {
        console.error("PDF ERROR:", err);

        res.status(err.statusCode || err.status || 500).json({
            message: err.message
        });
    }
}

/**
 * @description Controller to update title or completedTasks on an interview report for logged in user.
 */
async function updateInterviewReportController(req, res) {
    try {
        const { interviewId } = req.params
        const updates = {}

        if (typeof req.body.title === "string") {
            const trimmedTitle = req.body.title.trim()
            if (!trimmedTitle) {
                return res.status(400).json({
                    message: "Title cannot be empty."
                })
            }
            updates.title = trimmedTitle.slice(0, 200)
        }

        if (Array.isArray(req.body.completedTasks)) {
            updates.completedTasks = req.body.completedTasks
                .filter((taskKey) => typeof taskKey === "string")
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid fields provided to update."
            })
        }

        const interviewReport = await interviewReportModel.findOneAndUpdate(
            { _id: interviewId, user: req.user.id },
            { $set: updates },
            { new: true }
        )

        if (!interviewReport) {
            return res.status(404).json({
                message: "Interview report not found."
            })
        }

        res.status(200).json({
            message: "Interview report updated successfully.",
            interviewReport
        })
    } catch (err) {
        res.status(500).json({
            message: err.message
        })
    }
}

/**
 * @description Controller to delete an interview report by interviewId for logged in user.
 */
async function deleteInterviewReportController(req, res) {
    try {
        const { interviewId } = req.params

        const deletedReport = await interviewReportModel.findOneAndDelete({
            _id: interviewId,
            user: req.user.id
        })

        if (!deletedReport) {
            return res.status(404).json({
                message: "Interview report not found."
            })
        }

        res.status(200).json({
            message: "Interview report deleted successfully.",
            interviewId
        })
    } catch (err) {
        res.status(500).json({
            message: err.message
        })
    }
}

module.exports = { generateInterViewReportController, getInterviewReportByIdController, getAllInterviewReportsController, generateResumePdfController, updateInterviewReportController, deleteInterviewReportController }