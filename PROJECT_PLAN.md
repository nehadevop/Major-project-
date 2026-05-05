# Project Plan

## Title
Interactive Recycling Assistant Using Computer Vision and AI Agents

## Problem
People often do not know whether an item belongs in recycling, landfill, compost, or a special disposal stream. A wrong guess causes contamination and reduces recycling quality.

## Goal
Build a polished web app that uses Gemini image understanding and a LangChain multi-agent workflow to identify a waste item from a photo and explain the correct disposal action.

## Core Features
1. Upload an image of a waste item.
2. Detect the likely object and primary material.
3. Recommend the correct disposal bin.
4. Show confidence, reasoning, preparation steps, contamination risk, and circularity score.
5. Run a real multi-agent workflow with Coordinator, Vision, Sorting, Education, and Critic agents.
6. Display the agent orchestration trace in the UI.

## Why It Is Impressive
- Uses real multimodal AI instead of hard-coded image classes.
- Uses a LangChain agent architecture instead of one direct model call.
- Gives explainable output, not just a label.
- Maps well to HCI because the interface is built for clarity and decision support.
- Has a strong live-demo flow for evaluation.

## Demo Script
1. Upload a plastic bottle image.
2. Show how the app identifies the material.
3. Explain the recycle decision and rinsing step.
4. Upload a tricky item like food-soiled packaging.
5. Show uncertainty handling and warning about local rules.

## Future Scope
- Webcam capture
- City-specific recycling rules
- Voice interaction
- History of scanned items
