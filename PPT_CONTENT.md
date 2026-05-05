# PPT Content

## Slide 1: Title
**EcoSort AI**  
Interactive Recycling Assistant for Waste Classification

- College project on HCI, computer vision, and intelligent decision support
- Helps users identify the correct disposal bin from an item photo

## Slide 2: Problem Statement

- People often do not know whether an item belongs in recycling, landfill, compost, or a special disposal stream
- Incorrect disposal causes contamination and reduces recycling efficiency
- Most users need fast and simple guidance, not complex recycling rules

## Slide 3: Project Objective

- Build an interactive system that classifies waste items from images
- Recommend the correct disposal method
- Provide reasoning, preparation steps, and sustainability guidance
- Create a user-friendly interface focused on clarity and trust

## Slide 4: Proposed Solution

EcoSort AI allows a user to:

- Upload an image or capture an item using the camera
- Detect the item and material
- Receive a disposal recommendation
- View confidence, reuse ideas, and preparation steps
- Track the decision flow through a live activity monitor

## Slide 5: Key Features

- Image upload and live camera capture
- Waste classification from item photos
- Disposal bin recommendation
- Confidence score and contamination risk
- Reuse idea and eco tip
- Recent scan history
- Live decision workflow visualization

## Slide 6: Why This Project Is Unique

- Goes beyond simple classification by giving explainable output
- Focuses on real user interaction, not just model output
- Shows the internal decision workflow in a visual way
- Combines environmental usefulness with an interactive product-style interface

## Slide 7: System Workflow

1. User uploads or captures an image
2. System inspects the item
3. Material and item type are inferred
4. Disposal category is selected
5. Explanation and preparation steps are generated
6. Final result is shown in a clean central result panel

## Slide 8: Agent-Based Workflow

The system uses a role-based workflow:

- Coordinator: manages the overall flow
- Vision: identifies visible item and material clues
- Sorting: selects the correct disposal bin
- Education: explains the result to the user
- Critic: reviews the decision for safer output

## Slide 9: Technology Stack

- Frontend: HTML, CSS, JavaScript
- Backend: Node.js, Express
- File handling: Multer
- AI integration: Google Gemini
- Orchestration: LangChain-style multi-step workflow

## Slide 10: User Interface Design

- Single-page interface with a strong central result area
- Upload panel kept compact so the result remains the focus
- Status indicators for scan progress
- Live activity panel for workflow visibility
- Clean cards for result, explanation, and scan history

## Slide 11: HCI Considerations

- Clear information hierarchy
- Low interaction complexity
- Immediate visual feedback after upload
- Explainable results to improve trust
- Decision support instead of technical overload

## Slide 12: Expected Output

For each scanned item, the system provides:

- Detected item name
- Material type
- Disposal bin
- Confidence score
- Preparation steps
- Reuse idea
- Caution or warning

## Slide 13: Example Use Case

Example: Plastic bottle

- Item detected: Plastic bottle
- Material: Plastic
- Bin: Recycle
- Prep step: Rinse before disposal
- Eco tip: Reuse as a plant watering bottle

## Slide 14: Advantages

- Easy to use
- Environmentally relevant
- Interactive and visually engaging
- Supports better waste disposal decisions
- Strong demo value for project presentation

## Slide 15: Limitations

- Recycling rules may vary by location
- Accuracy depends on image quality
- Some items may be visually ambiguous
- Final decision should still consider local guidelines

## Slide 16: Future Scope

- Location-based recycling rules
- Voice interaction
- Mobile-first deployment
- Scan analytics dashboard
- Community recycling education mode

## Slide 17: Conclusion

- EcoSort AI is an interactive recycling assistant designed to simplify waste classification
- It combines image understanding, explainable output, and user-centered interface design
- The project demonstrates practical use of AI in an environmental and HCI context

## Slide 18: Thank You

**Thank You**  
Questions?
