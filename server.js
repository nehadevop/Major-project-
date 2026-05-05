import express from "express";
import fs from "fs";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import * as z from "zod";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

loadEnvFile();

const app = express();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});

const port = process.env.PORT || 3000;
const apiKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY;
const model = process.env.GEMINI_MODEL || process.env.GOOGLE_MODEL || "gemini-3-flash-preview";

const bins = ["Recycle", "Landfill", "Compost", "E-Waste", "Hazardous", "Unknown"];
const contaminationLevels = ["Low", "Medium", "High"];

const visionSchema = z.object({
  itemName: z.string(),
  material: z.string(),
  condition: z.string(),
  confidence: z.number().min(0).max(1),
  visualEvidence: z.array(z.string()).min(3).max(5),
  contaminationHints: z.string(),
});

const sortingSchema = z.object({
  bin: z.enum(bins),
  confidence: z.number().min(0).max(1),
  rationale: z.array(z.string()).min(3).max(4),
  prepSteps: z.array(z.string()).min(2).max(4),
  contaminationRisk: z.enum(contaminationLevels),
  warning: z.string(),
});

const educationSchema = z.object({
  verdict: z.string(),
  reasoning: z.array(z.string()).min(3).max(4),
  ecoTip: z.string(),
  reuseIdea: z.string(),
  circularityScore: z.number().min(0).max(100),
  agenticSummary: z.string(),
});

const criticSchema = z.object({
  approved: z.boolean(),
  reviewNotes: z.array(z.string()).min(2).max(4),
  calibrationNote: z.string(),
  confidenceAdjustment: z.number().min(-0.2).max(0.2),
});

const finalAnalysisSchema = z.object({
  itemName: z.string(),
  material: z.string(),
  bin: z.enum(bins),
  confidence: z.number().min(0).max(1),
  verdict: z.string(),
  reasoning: z.array(z.string()).min(3).max(4),
  prepSteps: z.array(z.string()).min(2).max(4),
  ecoTip: z.string(),
  warning: z.string(),
  circularityScore: z.number().min(0).max(100),
  contaminationRisk: z.enum(contaminationLevels),
  reuseIdea: z.string(),
  agenticSummary: z.string(),
  agentBreakdown: z.object({
    coordinatorAgent: z.string(),
    visionAgent: z.string(),
    sortingAgent: z.string(),
    educationAgent: z.string(),
    criticAgent: z.string(),
  }),
  orchestrationTrace: z.array(
    z.object({
      agent: z.string(),
      purpose: z.string(),
      output: z.string(),
    })
  ).min(1),
});

app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    hasApiKey: Boolean(apiKey),
  });
});

app.post("/api/analyze", upload.single("image"), async (req, res) => {
  if (!apiKey) {
    return res.status(500).json({
      error: "Missing GOOGLE_API_KEY or GEMINI_API_KEY. Add one before starting the server.",
    });
  }

  if (!req.file) {
    return res.status(400).json({
      error: "No image uploaded.",
    });
  }

  try {
    const analysis = await runAgenticRecyclingPipeline({
      apiKey,
      model,
      file: req.file,
    });

    res.json({
      model,
      architecture: "LangChain orchestrated specialist swarm",
      analysis,
    });
  } catch (error) {
    console.error("Agentic analysis failed:", error);
    res.status(500).json({
      error: "Failed to analyze image with the LangChain agent pipeline.",
      details: error.message,
    });
  }
});

app.post("/api/analyze-stream", upload.single("image"), async (req, res) => {
  if (!apiKey) {
    return res.status(500).json({
      error: "Missing GOOGLE_API_KEY or GEMINI_API_KEY. Add one before starting the server.",
    });
  }

  if (!req.file) {
    return res.status(400).json({
      error: "No image uploaded.",
    });
  }

  res.writeHead(200, {
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
  });
  res.flushHeaders?.();

  const emit = (event, data) => {
    res.write(`event: ${event}\n`);
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  try {
    emit("status", {
      message: "Swarm boot sequence started.",
      architecture: "LangChain orchestrated specialist swarm",
      model,
    });

    const analysis = await runAgenticRecyclingPipeline({
      apiKey,
      model,
      file: req.file,
      emit,
    });

    emit("result", {
      model,
      architecture: "LangChain orchestrated specialist swarm",
      analysis,
    });
  } catch (error) {
    console.error("Agentic stream failed:", error);
    emit("error", {
      error: "Failed to analyze image with the LangChain agent pipeline.",
      details: error.message,
    });
  } finally {
    res.end();
  }
});

app.listen(port, () => {
  console.log(`Interactive Recycling Assistant running on http://localhost:${port}`);
});

async function runAgenticRecyclingPipeline({ apiKey, model, file, emit = () => {} }) {
  const trace = [];
  const imageData = file.buffer.toString("base64");
  const mimeType = file.mimetype;
  const llm = createModel({ apiKey, model });
  const imageMessage = createImageMessage({ imageData, mimeType });

  emit("agent", {
    agent: "Coordinator Agent",
    phase: "working",
    message: "Parsing request and scheduling specialist agents.",
  });

  emit("agent", {
    agent: "Vision Agent",
    phase: "working",
    message: "Inspecting image and extracting object/material clues.",
  });
  const vision = await invokeStructured({
    llm,
    schema: visionSchema,
    systemPrompt: [
      "You are the Vision Agent in a recycling analysis swarm.",
      "Inspect the image carefully and identify the object, primary material, visible condition, and contamination clues.",
      "Be observant and concise. Do not guess wildly when confidence is low.",
    ].join(" "),
    userText: "Inspect the uploaded waste item image and return the visual findings.",
    imageMessage,
  });
  trace.push({
    agent: "Vision Agent",
    purpose: "Identify the object and visible material clues",
    output: `${vision.itemName}; material: ${vision.material}; evidence: ${vision.visualEvidence.join(", ")}`,
  });
  emit("agent", {
    agent: "Vision Agent",
    phase: "complete",
    message: `Completed visual analysis for ${vision.itemName}.`,
  });
  emit("trace", trace.at(-1));

  emit("agent", {
    agent: "Sorting Agent",
    phase: "working",
    message: "Evaluating disposal stream and contamination risk.",
  });
  const sorting = await invokeStructured({
    llm,
    schema: sortingSchema,
    systemPrompt: [
      "You are the Sorting Agent in a recycling analysis swarm.",
      "You decide the best disposal stream for the item using visual observations and practical recycling rules.",
      "Prefer safety and clarity. If disposal is uncertain, use Unknown and explain why.",
      "Always mention local rule sensitivity in the warning when needed.",
    ].join(" "),
    userText: [
      "Choose the best disposal stream for this uploaded item.",
      `Vision report: ${JSON.stringify(vision)}`,
    ].join(" "),
    imageMessage,
  });
  trace.push({
    agent: "Sorting Agent",
    purpose: "Choose the safest disposal stream and prep steps",
    output: `${sorting.bin}; risk: ${sorting.contaminationRisk}; prep: ${sorting.prepSteps.join(", ")}`,
  });
  emit("agent", {
    agent: "Sorting Agent",
    phase: "complete",
    message: `Selected ${sorting.bin} with ${sorting.contaminationRisk.toLowerCase()} contamination risk.`,
  });
  emit("trace", trace.at(-1));

  emit("agent", {
    agent: "Education Agent",
    phase: "working",
    message: "Generating the user-facing explanation and eco guidance.",
  });
  const education = await invokeStructured({
    llm,
    schema: educationSchema,
    systemPrompt: [
      "You are the Education Agent in a recycling analysis swarm.",
      "Translate technical findings into a student-friendly verdict, reasons, eco tip, reuse idea, and a circularity score.",
      "Keep the output sharp enough for a college viva or live demo.",
    ].join(" "),
    userText: [
      "Turn the specialist findings into a strong demo-ready explanation.",
      `Vision report: ${JSON.stringify(vision)}`,
      `Sorting report: ${JSON.stringify(sorting)}`,
    ].join(" "),
  });
  trace.push({
    agent: "Education Agent",
    purpose: "Explain the decision in user-friendly language",
    output: `${education.verdict}; reuse idea: ${education.reuseIdea}; circularity: ${education.circularityScore}`,
  });
  emit("agent", {
    agent: "Education Agent",
    phase: "complete",
    message: "Generated verdict, reuse idea, and circularity summary.",
  });
  emit("trace", trace.at(-1));

  emit("agent", {
    agent: "Critic Agent",
    phase: "working",
    message: "Auditing confidence, safety, and uncertainty handling.",
  });
  const critic = await invokeStructured({
    llm,
    schema: criticSchema,
    systemPrompt: [
      "You are the Critic Agent in a recycling analysis swarm.",
      "Review the outputs of the other agents for overconfidence, weak reasoning, or unsafe disposal advice.",
      "Be strict about calibration and note any uncertainty the final answer should preserve.",
    ].join(" "),
    userText: [
      "Audit the full pipeline output for quality and confidence calibration.",
      `Vision report: ${JSON.stringify(vision)}`,
      `Sorting report: ${JSON.stringify(sorting)}`,
      `Education report: ${JSON.stringify(education)}`,
    ].join(" "),
  });
  trace.push({
    agent: "Critic Agent",
    purpose: "Audit confidence and catch weak disposal advice",
    output: `${critic.approved ? "approved" : "needs revision"}; ${critic.reviewNotes.join(" | ")}`,
  });
  emit("agent", {
    agent: "Critic Agent",
    phase: "complete",
    message: critic.approved ? "Approved the pipeline result." : "Flagged issues for refinement.",
  });
  emit("trace", trace.at(-1));

  emit("agent", {
    agent: "Coordinator Agent",
    phase: "synthesizing",
    message: "Synthesizing final structured answer from specialist outputs.",
  });

  const finalAnalysis = await invokeStructured({
    llm,
    schema: finalAnalysisSchema,
    systemPrompt: [
      "You are the Coordinator Agent of an agentic recycling swarm built with LangChain.",
      "Synthesize the specialist outputs into one final answer.",
      "Preserve uncertainty honestly and make the final output defensible for a college HCI demo.",
    ].join(" "),
    userText: [
      `Vision report: ${JSON.stringify(vision)}`,
      `Sorting report: ${JSON.stringify(sorting)}`,
      `Education report: ${JSON.stringify(education)}`,
      `Critic report: ${JSON.stringify(critic)}`,
      `Trace so far: ${JSON.stringify(trace)}`,
      "Return the final structured answer.",
    ].join(" "),
  });

  finalAnalysis.orchestrationTrace = trace;
  finalAnalysis.agentBreakdown = {
    coordinatorAgent: "Routes the workflow, sequences specialist calls, and synthesizes the final structured answer.",
    visionAgent: "Extracts the visible object identity, material clues, and contamination hints from the image.",
    sortingAgent: "Maps the item to the safest disposal stream with prep steps and local-rule sensitivity.",
    educationAgent: "Turns specialist findings into demo-ready reasoning, eco guidance, and reuse suggestions.",
    criticAgent: "Audits the pipeline for overconfidence and pushes the final answer toward safer uncertainty handling.",
  };

  if (trace.length < 4) {
    throw new Error("Specialist swarm did not complete all stages.");
  }

  emit("agent", {
    agent: "Coordinator Agent",
    phase: "complete",
    message: "Synthesized the final structured answer from all specialist outputs.",
  });

  return finalAnalysis;
}

async function invokeStructured({ llm, schema, systemPrompt, userText, imageMessage }) {
  const structured = llm.withStructuredOutput(schema);
  const messages = [new SystemMessage(systemPrompt)];

  if (imageMessage) {
    messages.push(
      new HumanMessage({
        content: [
          {
            type: "text",
            text: userText,
          },
          ...imageMessage.content,
        ],
      })
    );
  } else {
    messages.push(new HumanMessage(userText));
  }

  return structured.invoke(messages);
}

function createImageMessage({ imageData, mimeType }) {
  return new HumanMessage({
    content: [
      {
        type: "image_url",
        image_url: {
          url: `data:${mimeType};base64,${imageData}`,
        },
      },
    ],
  });
}

function createModel({ apiKey, model }) {
  return new ChatGoogleGenerativeAI({
    apiKey,
    model,
    temperature: 0.2,
    maxRetries: 2,
  });
}

function loadEnvFile() {
  const envPath = path.join(__dirname, ".env");

  try {
    if (!fs.existsSync(envPath)) {
      return;
    }

    const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) {
        continue;
      }

      const separatorIndex = trimmed.indexOf("=");
      if (separatorIndex === -1) {
        continue;
      }

      const key = trimmed.slice(0, separatorIndex).trim();
      const value = trimmed.slice(separatorIndex + 1).trim().replace(/^"(.*)"$/, "$1");

      if (!(key in process.env)) {
        process.env[key] = value;
      }
    }
  } catch {
    // Ignore missing or unreadable .env files.
  }
}
