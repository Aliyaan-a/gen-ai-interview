const { GoogleGenAI } = require("@google/genai")
const { z } = require("zod")
const { zodToJsonSchema } = require("zod-to-json-schema")
const puppeteer = require("puppeteer")

// Model name comes from .env so you can switch models without touching code.
// Example .env line:  GEMINI_MODEL=gemini-3.6-flash
const MODEL = process.env.GEMINI_MODEL || "gemini-3.6-flash"

// Models tried, in order, when the main one is overloaded (503) or out of quota (429).
// Override with a comma-separated list, e.g.  GEMINI_FALLBACK_MODELS=gemini-3.5-flash,gemini-flash-lite-latest
// (gemini-2.5-* models are no longer available to new API keys.)
const FALLBACK_MODELS = (process.env.GEMINI_FALLBACK_MODELS || "gemini-3.5-flash,gemini-flash-lite-latest,gemini-3-flash-preview")
    .split(",")
    .map(m => m.trim())
    .filter(m => m && m !== MODEL)

// If every model is busy, go through the list again this many extra times, pausing first.
const EXTRA_ROUNDS = 1
const ROUND_DELAY_MS = 1500

if (!process.env.GOOGLE_GENAI_API_KEY) {
    console.error("GOOGLE_GENAI_API_KEY is missing from .env")
}

const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GENAI_API_KEY
})


const qaItem = (kind) => z.object({
    question: z.string().describe(`The ${kind} question that can be asked in the interview`),
    intention: z.string().describe("The intention of the interviewer behind asking this question"),
    answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc.")
})

const interviewReportSchema = z.object({
    matchScore: z.number().describe("A score between 0 and 100 indicating how well the candidate's profile matches the job description"),
    technicalQuestions: z.array(qaItem("technical")).describe("Technical questions that can be asked in the interview along with their intention and how to answer them"),
    behavioralQuestions: z.array(qaItem("behavioral")).describe("Behavioral questions that can be asked in the interview along with their intention and how to answer them"),
    skillGaps: z.array(z.object({
        skill: z.string().describe("The skill which the candidate is lacking"),
        severity: z.enum(["low", "medium", "high"]).describe("How important this skill is for the job and how much it can impact the candidate's chances")
    })).describe("List of skill gaps in the candidate's profile along with their severity"),
    preparationPlan: z.array(z.object({
        day: z.number().describe("The day number in the preparation plan, starting from 1"),
        focus: z.string().describe("The main focus of this day, e.g. data structures, system design, mock interviews"),
        tasks: z.array(z.string()).describe("Tasks to be done on this day")
    })).describe("A day-wise preparation plan for the candidate"),
    title: z.string().describe("The title of the job for which the interview report is generated"),
})

const resumePdfSchema = z.object({
    html: z.string().describe("The HTML content of the resume which can be converted to PDF using puppeteer")
})


// Turns Gemini API errors into short, readable messages.
function explainGeminiError(err, model = MODEL) {
    const msg = err?.message || String(err)
    if (msg.includes("free tier is not available")) {
        return "Gemini free tier is not available for this Google Cloud project. Enable billing in AI Studio or use an API key from an eligible project."
    }
    if (msg.includes("API key not valid") || msg.includes("API_KEY_INVALID")) {
        return "Gemini API key is invalid. Check GOOGLE_GENAI_API_KEY in .env."
    }
    if (msg.includes("RESOURCE_EXHAUSTED") || msg.includes("429")) {
        return "Gemini rate limit or quota reached. Wait a bit and try again."
    }
    if (msg.includes("NOT_FOUND") || msg.includes("is not found")) {
        return `Model "${model}" was not found or is not available to this API key. Check GEMINI_MODEL / GEMINI_FALLBACK_MODELS in .env.`
    }
    if (msg.includes("UNAVAILABLE") || msg.includes("high demand") || msg.includes("503")) {
        return "The AI service is busy right now. Please try again in a minute."
    }
    return msg
}

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms))

// Google is temporarily busy: worth retrying the same model after a short wait.
function isOverloaded(err) {
    const msg = err?.message || ""
    return err?.status === 503 || err?.status === 500 ||
        msg.includes("UNAVAILABLE") || msg.includes("high demand") || msg.includes("INTERNAL")
}

// This model can't serve us right now (quota used up or model unavailable): try the next model.
function shouldTryNextModel(err) {
    const msg = err?.message || ""
    return isOverloaded(err) || err?.status === 429 || err?.status === 404 ||
        msg.includes("RESOURCE_EXHAUSTED") || msg.includes("NOT_FOUND") || msg.includes("is not found")
}

async function callModel(model, prompt, schema) {
    const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            // responseJsonSchema accepts standard JSON Schema (what zodToJsonSchema produces).
            // responseSchema expects Google's own OpenAPI-style subset and can reject it.
            responseJsonSchema: zodToJsonSchema(schema),
        }
    })
    return JSON.parse(response.text)
}

async function askGeminiForJson(prompt, schema) {
    const models = [ MODEL, ...FALLBACK_MODELS ]
    let lastError
    let lastModel = MODEL

    // Busy model? Move to the next one immediately instead of waiting on it.
    // Only when every model has failed do we pause and go round once more.
    for (let round = 0; round <= EXTRA_ROUNDS; round++) {
        if (round > 0) {
            console.warn(`Gemini: all models busy, trying again in ${ROUND_DELAY_MS}ms...`)
            await sleep(ROUND_DELAY_MS)
        }
        for (const model of models) {
            lastModel = model
            try {
                const result = await callModel(model, prompt, schema)
                if (model !== MODEL || round > 0) {
                    console.log(`Gemini: succeeded with "${model}"`)
                }
                return result
            } catch (err) {
                lastError = err
                // e.g. invalid API key or bad request: another model or another try won't help
                if (!shouldTryNextModel(err)) break
                console.warn(`Gemini: "${model}" unavailable (${err?.status || "error"}), trying next model...`)
            }
        }
        if (!shouldTryNextModel(lastError)) break
    }

    const friendly = new Error(explainGeminiError(lastError, lastModel))
    friendly.status = lastError?.status || 502
    friendly.cause = lastError
    throw friendly
}


async function generateInterviewReport({ resume, selfDescription, jobDescription }) {
    const prompt = `Generate an interview report for a candidate with the following details:
Resume: ${resume}
Self Description: ${selfDescription}
Job Description: ${jobDescription}
`
    return askGeminiForJson(prompt, interviewReportSchema)
}


async function generatePdfFromHtml(htmlContent) {
    const browser = await puppeteer.launch()
    try {
        const page = await browser.newPage()
        await page.setContent(htmlContent, { waitUntil: "networkidle0" })
        return await page.pdf({
            format: "A4",
            margin: { top: "20mm", bottom: "20mm", left: "15mm", right: "15mm" }
        })
    } finally {
        // Always close Chrome, even if something above fails.
        await browser.close()
    }
}

async function generateResumePdf({ resume, selfDescription, jobDescription }) {
    const prompt = `Generate resume for a candidate with the following details:
Resume: ${resume}
Self Description: ${selfDescription}
Job Description: ${jobDescription}

The response should be a JSON object with a single field "html" which contains the HTML content of the resume, ready to be converted to PDF with puppeteer.
The resume should be tailored for the given job description and highlight the candidate's strengths and relevant experience. The HTML should be well-formatted, structured, easy to read and visually appealing.
The content should not sound AI-generated; it should read like a real human-written resume.
You can highlight content with some colors or font styles, but the overall design should be simple and professional.
The content should be ATS friendly, i.e. easily parsable by ATS systems without losing important information.
The resume should be 1-2 pages when converted to PDF. Focus on quality over quantity and include everything relevant that can increase the candidate's chances of an interview call.
`
    const { html } = await askGeminiForJson(prompt, resumePdfSchema)
    return generatePdfFromHtml(html)
}

module.exports = { generateInterviewReport, generateResumePdf }
