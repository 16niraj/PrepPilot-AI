import { getAllInterviewReports, generateInterviewReport, getInterviewReportById, generateResumePdf, updateInterviewReport, deleteInterviewReport } from "../services/interview.api"
import { useCallback, useContext, useEffect } from "react"
import { InterviewContext } from "../interview.context"
import { useParams } from "react-router"


export const useInterview = () => {

    const context = useContext(InterviewContext)
    const { interviewId } = useParams()

    if (!context) {
        throw new Error("useInterview must be used within an InterviewProvider")
    }

    const { loading, setLoading, pdfLoading, setPdfLoading, report, setReport, reports, setReports } = context

    const generateReport = useCallback(async ({ jobDescription, jobDescriptionFile, selfDescription, resumeFile }) => {
        setLoading(true)
        let response = null
        try {
            response = await generateInterviewReport({ jobDescription, jobDescriptionFile, selfDescription, resumeFile })
            setReport(response.interviewReport)
            return response.interviewReport
        } catch (error) {
            console.error(error)
            return null
        } finally {
            setLoading(false)
        }
    }, [setLoading, setReport])

    const getReportById = useCallback(async (id) => {
        setLoading(true)
        let response = null
        try {
            response = await getInterviewReportById(id)
            setReport(response.interviewReport)
            return response.interviewReport
        } catch (error) {
            console.error(error)
            return null
        } finally {
            setLoading(false)
        }
    }, [setLoading, setReport])

    const getReports = useCallback(async () => {
        setLoading(true)
        let response = null
        try {
            response = await getAllInterviewReports()
            setReports(response.interviewReports || [])
            return response.interviewReports || []
        } catch (error) {
            console.error(error)
            return []
        } finally {
            setLoading(false)
        }
    }, [setLoading, setReports])

    const getResumePdf = useCallback(async (interviewReportId) => {
        setPdfLoading(true)
        try {
            const response = await generateResumePdf({ interviewReportId })
            const url = window.URL.createObjectURL(new Blob([response], { type: "application/pdf" }))
            const link = document.createElement("a")
            link.href = url
            link.setAttribute("download", `resume_${interviewReportId}.pdf`)
            document.body.appendChild(link)
            link.click()
            link.remove()
            window.URL.revokeObjectURL(url)
            return { ok: true }
        } catch (error) {
            console.error(error)
            let message = "Failed to generate your tailored resume PDF. Please try again."
            if (error?.response?.data instanceof Blob) {
                try {
                    const text = await error.response.data.text()
                    const parsed = JSON.parse(text)
                    if (parsed?.message) message = parsed.message
                } catch {
                    // ignore blob JSON parse errors
                }
            } else if (error?.response?.data?.message) {
                message = error.response.data.message
            }
            return { ok: false, error: message }
        } finally {
            setPdfLoading(false)
        }
    }, [setPdfLoading])

    const updateReport = useCallback(async (id, payload) => {
        try {
            const data = await updateInterviewReport(id, payload)
            if (data?.interviewReport) {
                setReport(data.interviewReport)
                setReports((prev) =>
                    prev.map((item) => (item._id === id ? { ...item, ...data.interviewReport } : item))
                )
                return data.interviewReport
            }
            return null
        } catch (error) {
            console.error(error)
            return null
        }
    }, [setReport, setReports])

    const deleteReport = useCallback(async (id) => {
        try {
            await deleteInterviewReport(id)
            setReports((prev) => prev.filter((item) => item._id !== id))
            if (report?._id === id) {
                setReport(null)
            }
            return true
        } catch (error) {
            console.error(error)
            return false
        }
    }, [report, setReport, setReports])

    useEffect(() => {
        if (interviewId) {
            getReportById(interviewId)
        } else {
            getReports()
        }
    }, [interviewId, getReportById, getReports])

    return { loading, pdfLoading, report, reports, generateReport, getReportById, getReports, getResumePdf, updateReport, deleteReport }

}
