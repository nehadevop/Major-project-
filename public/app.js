const form = document.getElementById("analyze-form");
const imageInput = document.getElementById("image-input");
const dropzone = document.getElementById("dropzone");
const preview = document.getElementById("preview");
const submitBtn = document.getElementById("submit-btn");
const cameraBtn = document.getElementById("camera-btn");
const closeCameraBtn = document.getElementById("close-camera-btn");
const captureBtn = document.getElementById("capture-btn");
const statusPill = document.getElementById("status-pill");
const modelPill = document.getElementById("model-pill");
const emptyState = document.getElementById("empty-state");
const results = document.getElementById("results");
const cameraPanel = document.getElementById("camera-panel");
const cameraFeed = document.getElementById("camera-feed");
const cameraCanvas = document.getElementById("camera-canvas");
const pipeline = document.getElementById("pipeline");
const historyList = document.getElementById("history-list");
const traceList = document.getElementById("trace-list");
const monitorLog = document.getElementById("monitor-log");
const swarmNodes = Array.from(document.querySelectorAll(".swarm-node"));

const itemName = document.getElementById("item-name");
const binPill = document.getElementById("bin-pill");
const confidenceText = document.getElementById("confidence-text");
const confidenceBar = document.getElementById("confidence-bar");
const circularityScore = document.getElementById("circularity-score");
const contaminationRisk = document.getElementById("contamination-risk");
const material = document.getElementById("material");
const verdict = document.getElementById("verdict");
const reasoningList = document.getElementById("reasoning-list");
const prepList = document.getElementById("prep-list");
const ecoTip = document.getElementById("eco-tip");
const reuseIdea = document.getElementById("reuse-idea");
const agenticSummary = document.getElementById("agentic-summary");
const warningText = document.getElementById("warning");
const coordinatorAgent = document.getElementById("coordinator-agent");
const visionAgent = document.getElementById("vision-agent");
const sortingAgent = document.getElementById("sorting-agent");
const educationAgent = document.getElementById("education-agent");
const criticAgent = document.getElementById("critic-agent");

const HISTORY_KEY = "ecoSortHistory";
let cameraStream = null;

init();
renderHistory();

async function init() {
  try {
    const response = await fetch("/api/health");
    const data = await response.json();
    modelPill.textContent = data.hasApiKey ? "System ready" : "API key required";
  } catch {
    modelPill.textContent = "Backend offline";
  }
}

imageInput.addEventListener("change", () => {
  const [file] = imageInput.files;
  renderPreview(file);
});

cameraBtn.addEventListener("click", openCamera);
closeCameraBtn.addEventListener("click", closeCamera);
captureBtn.addEventListener("click", captureFromCamera);

dropzone.addEventListener("dragover", (event) => {
  event.preventDefault();
  dropzone.classList.add("dragover");
});

dropzone.addEventListener("dragleave", () => {
  dropzone.classList.remove("dragover");
});

dropzone.addEventListener("drop", (event) => {
  event.preventDefault();
  dropzone.classList.remove("dragover");
  const [file] = event.dataTransfer.files;
  if (!file) {
    return;
  }

  imageInput.files = event.dataTransfer.files;
  renderPreview(file);
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const [file] = imageInput.files;
  if (!file) {
    setStatus("Please choose an image first.", "error");
    return;
  }

  const payload = new FormData();
  payload.append("image", file);

  submitBtn.disabled = true;
  startLiveMonitor();
  setStatus("Analyzing item...", "loading");

  try {
    const streamResult = await streamAnalysis(payload);
    if (!streamResult) {
      throw new Error("No final streamed result received.");
    }

    renderResults(streamResult.analysis);
    modelPill.textContent = "System ready";
    setStatus("Analysis complete.", "success");
  } catch (error) {
    stopLiveMonitor("error");
    setStatus(error.message, "error");
  } finally {
    submitBtn.disabled = false;
  }
});

async function streamAnalysis(payload) {
  const response = await fetch("/api/analyze-stream", {
    method: "POST",
    body: payload,
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || "Analysis failed.");
  }

  if (!response.body) {
    throw new Error("Streaming is not supported in this browser.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let finalResult = null;

  while (true) {
    const { value, done } = await reader.read();
    if (done) {
      break;
    }

    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split("\n\n");
    buffer = parts.pop() || "";

    for (const part of parts) {
      const parsed = parseSseChunk(part);
      if (!parsed) {
        continue;
      }

      const maybeResult = handleStreamEvent(parsed.event, parsed.data);
      if (maybeResult) {
        finalResult = maybeResult;
      }
    }
  }

  return finalResult;
}

function parseSseChunk(chunk) {
  const lines = chunk.split("\n");
  let event = "message";
  const dataLines = [];

  for (const line of lines) {
    if (line.startsWith("event:")) {
      event = line.slice(6).trim();
    } else if (line.startsWith("data:")) {
      dataLines.push(line.slice(5).trim());
    }
  }

  if (dataLines.length === 0) {
    return null;
  }

  return {
    event,
    data: JSON.parse(dataLines.join("\n")),
  };
}

function handleStreamEvent(eventName, payload) {
  if (eventName === "status") {
    appendMonitorEntry("System", "Analysis started.");
    return null;
  }

  if (eventName === "agent") {
    updateAgentNode(payload.agent, payload.phase);
    appendMonitorEntry(payload.agent, payload.message);
    return null;
  }

  if (eventName === "trace") {
    appendTraceEntry(payload);
    return null;
  }

  if (eventName === "error") {
    throw new Error(payload.error || payload.details || "Streaming failed.");
  }

  if (eventName === "result") {
    markAllNodesComplete();
    appendMonitorEntry("System", "Analysis complete.");
    return payload;
  }

  return null;
}

function renderPreview(file) {
  if (!file) {
    preview.hidden = true;
    preview.removeAttribute("src");
    return;
  }

  preview.src = URL.createObjectURL(file);
  preview.hidden = false;
}

function renderResults(analysis) {
  emptyState.hidden = true;
  results.hidden = false;

  itemName.textContent = analysis.itemName;
  binPill.textContent = analysis.bin;
  material.textContent = analysis.material;
  verdict.textContent = analysis.verdict;
  confidenceText.textContent = `${Math.round(analysis.confidence * 100)}%`;
  confidenceBar.style.width = `${Math.max(4, Math.min(analysis.confidence * 100, 100))}%`;
  circularityScore.textContent = `${analysis.circularityScore}/100`;
  contaminationRisk.textContent = analysis.contaminationRisk;
  ecoTip.textContent = analysis.ecoTip;
  reuseIdea.textContent = analysis.reuseIdea;
  agenticSummary.textContent = analysis.agenticSummary;
  warningText.textContent = analysis.warning;
  coordinatorAgent.textContent = analysis.agentBreakdown.coordinatorAgent;
  visionAgent.textContent = analysis.agentBreakdown.visionAgent;
  sortingAgent.textContent = analysis.agentBreakdown.sortingAgent;
  educationAgent.textContent = analysis.agentBreakdown.educationAgent;
  criticAgent.textContent = analysis.agentBreakdown.criticAgent;

  replaceList(reasoningList, analysis.reasoning);
  replaceList(prepList, analysis.prepSteps);
  renderTrace(analysis.orchestrationTrace || []);
  styleBin(analysis.bin);
  animatePipeline();
  saveHistory(analysis);
}

function replaceList(target, values) {
  target.innerHTML = "";
  for (const value of values) {
    const li = document.createElement("li");
    li.textContent = value;
    target.appendChild(li);
  }
}

function styleBin(bin) {
  const theme = {
    Recycle: ["#dff3e3", "#2f7d4c"],
    Compost: ["#e6f0d9", "#496b2d"],
    Landfill: ["#f3e7d7", "#8b6425"],
    "E-Waste": ["#dce8f6", "#2d628e"],
    Hazardous: ["#f8dedc", "#a43c35"],
    Unknown: ["#ece9e1", "#5f5b51"],
  }[bin] || ["#ece9e1", "#5f5b51"];

  binPill.style.background = theme[0];
  binPill.style.color = theme[1];
}

function setStatus(message, state) {
  statusPill.textContent = message;
  statusPill.className = `status-pill ${state}`;
}

function startLiveMonitor() {
  resetSwarmNodes();
  traceList.innerHTML = "";
  monitorLog.innerHTML = "";
  appendMonitorEntry("System", "Starting scan.");
  updateAgentNode("Coordinator Agent", "working");
}

function stopLiveMonitor(mode) {
  if (mode === "error") {
    appendMonitorEntry("System", "Scan stopped before completion.");
    resetSwarmNodes("error");
  }
}

function resetSwarmNodes(mode = "idle") {
  for (const node of swarmNodes) {
    node.classList.remove("active", "complete", "error");
    const label = node.querySelector("strong");
    if (mode === "error") {
      node.classList.add("error");
      label.textContent = "Interrupted";
    } else {
      label.textContent = "Idle";
    }
  }
}

function updateAgentNode(agentName, phase) {
  for (const node of swarmNodes) {
    const label = node.querySelector("strong");
    if (node.dataset.agent === agentName) {
      node.classList.remove("complete", "error");
      if (phase === "complete") {
        node.classList.remove("active");
        node.classList.add("complete");
        label.textContent = "Completed";
      } else {
        node.classList.add("active");
        label.textContent = phase === "synthesizing" ? "Synthesizing" : "Working";
      }
    }
  }
}

function markAllNodesComplete() {
  for (const node of swarmNodes) {
    const label = node.querySelector("strong");
    node.classList.remove("active", "error");
    node.classList.add("complete");
    label.textContent = "Completed";
  }
}

function appendTraceEntry(step) {
  const card = document.createElement("article");
  card.className = "trace-item";
  card.innerHTML = `
    <div class="trace-top">
      <strong>${step.agent}</strong>
      <span>${step.purpose}</span>
    </div>
    <p>${step.output}</p>
  `;
  traceList.prepend(card);
}

function appendMonitorEntry(agent, message) {
  const empty = monitorLog.querySelector(".monitor-log-empty");
  if (empty) {
    empty.remove();
  }

  const entry = document.createElement("article");
  entry.className = "monitor-entry";
  entry.innerHTML = `
    <div class="monitor-entry-top">
      <strong>${agent}</strong>
      <span>${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
    </div>
    <p>${message}</p>
  `;
  monitorLog.prepend(entry);
}

async function openCamera() {
  if (!navigator.mediaDevices?.getUserMedia) {
    setStatus("Camera access is not supported in this browser.", "error");
    return;
  }

  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "environment" },
      audio: false,
    });
    cameraFeed.srcObject = cameraStream;
    cameraPanel.hidden = false;
    setStatus("Camera ready. Capture a frame to analyze.", "success");
  } catch {
    setStatus("Camera access denied or unavailable.", "error");
  }
}

function closeCamera() {
  if (cameraStream) {
    for (const track of cameraStream.getTracks()) {
      track.stop();
    }
    cameraStream = null;
  }

  cameraFeed.srcObject = null;
  cameraPanel.hidden = true;
}

function captureFromCamera() {
  if (!cameraStream) {
    setStatus("Open the camera before capturing.", "error");
    return;
  }

  const width = cameraFeed.videoWidth || 1280;
  const height = cameraFeed.videoHeight || 720;
  cameraCanvas.width = width;
  cameraCanvas.height = height;

  const context = cameraCanvas.getContext("2d");
  context.drawImage(cameraFeed, 0, 0, width, height);

  cameraCanvas.toBlob((blob) => {
    if (!blob) {
      setStatus("Could not capture image from camera.", "error");
      return;
    }

    const file = new File([blob], `camera-capture-${Date.now()}.png`, { type: "image/png" });
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(file);
    imageInput.files = dataTransfer.files;
    renderPreview(file);
    setStatus("Frame captured. You can analyze it now.", "success");
    closeCamera();
  }, "image/png");
}

function animatePipeline() {
  const steps = Array.from(pipeline.querySelectorAll(".pipeline-step"));
  steps.forEach((step) => step.classList.remove("active"));

  steps.forEach((step, index) => {
    window.setTimeout(() => {
      step.classList.add("active");
    }, 220 * (index + 1));
  });
}

function renderTrace(trace) {
  traceList.innerHTML = "";

  if (trace.length === 0) {
    traceList.innerHTML = '<div class="history-empty">No agent trace available for this scan.</div>';
    return;
  }

  for (const step of trace) {
    const card = document.createElement("article");
    card.className = "trace-item";
    card.innerHTML = `
      <div class="trace-top">
        <strong>${step.agent}</strong>
        <span>${step.purpose}</span>
      </div>
      <p>${step.output}</p>
    `;
    traceList.appendChild(card);
  }
}

function saveHistory(analysis) {
  const item = {
    id: crypto.randomUUID(),
    itemName: analysis.itemName,
    bin: analysis.bin,
    material: analysis.material,
    confidence: Math.round(analysis.confidence * 100),
    verdict: analysis.verdict,
    scannedAt: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };

  const history = readHistory();
  history.unshift(item);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 6)));
  renderHistory();
}

function renderHistory() {
  const history = readHistory();
  historyList.innerHTML = "";

  if (history.length === 0) {
    historyList.innerHTML = '<div class="history-empty">No scans yet. Your recent results will appear here.</div>';
    return;
  }

  for (const entry of history) {
    const card = document.createElement("article");
    card.className = "history-item";
    card.innerHTML = `
      <div class="history-top">
        <strong>${entry.itemName}</strong>
        <span>${entry.scannedAt}</span>
      </div>
      <div class="history-tags">
        <span>${entry.bin}</span>
        <span>${entry.material}</span>
        <span>${entry.confidence}%</span>
      </div>
      <p>${entry.verdict}</p>
    `;
    historyList.appendChild(card);
  }
}

function readHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
  } catch {
    return [];
  }
}
