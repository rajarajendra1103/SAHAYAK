const getGroqApiKey = () => import.meta.env.VITE_GROQ_API_KEY;

export const getGeminiResponse = async (prompt) => {
    const API_KEY = getGroqApiKey();
    if (!API_KEY) {
        console.error("Groq AI: API Key is missing.");
        throw Error("AI not initialized. API Key is missing.");
    }

    try {
        console.log("Groq AI: Sending prompt...", prompt.substring(0, 100) + "...");

        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${API_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: "llama-3.3-70b-versatile",
                messages: [
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                temperature: 0.7
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            console.error("Groq API Error Details:", errorData);
            throw new Error(errorData.error?.message || `API Error: ${response.status}`);
        }

        const data = await response.json();
        const text = data.choices[0].message.content;

        console.log("Groq AI: Received response. Length:", text.length);
        console.log("Raw Groq Response:", text);
        return text;
    } catch (error) {
        console.error("Groq AI Error:", error);
        throw error;
    }
};

export const getSimplifiedDefinition = async (word) => {
    const prompt = `Act as an expert teacher. Provide a simple, child-friendly definition, pronunciation, and an example for the word: "${word}". 
    Also provide 2 synonyms and 1 antonym. 
    Format the response EXCLUSIVELY as a JSON object with these keys: word, definition, pronunciation, synonyms, antonyms, example, explanationForKids. No extra text.`;

    try {
        const responseText = await getGeminiResponse(prompt);
        const firstBrace = responseText.indexOf('{');
        const lastBrace = responseText.lastIndexOf('}');

        if (firstBrace !== -1 && lastBrace !== -1) {
            const jsonStr = responseText.substring(firstBrace, lastBrace + 1);
            return JSON.parse(jsonStr);
        }
        throw new Error("No JSON found in response");
    } catch (error) {
        console.error("Dictionary AI Error:", error);
        return null;
    }
};

export const generateStory = async (topic) => {
    const prompt = `Write a short, engaging educational story for children aged 8-12 about: "${topic}". 
    The story should be culturally relevant to an Indian classroom context and explain the concept simply. 
    Keep it under 300 words.`;
    return await getGeminiResponse(prompt);
};

export const extractLessonIntelligence = async (subject, grade, content) => {
    const prompt = `Act as an expert Educational Architect and AI Content Analyst. 
    I will provide you with lesson material or syllabus content for Class ${grade} ${subject}.
    
    TASK 1: 🔎 SYLLABUS PARSING
    - Segment chapters if multiple are present.
    - Breakdown into specific topics.
    - Map skills (Reading, Writing, Analytical, etc.) to each topic.

    TASK 2: 📑 LESSON STRUCTURE EXTRACTION
    - Identify Learning Objectives.
    - Extract Theory Concepts, Definitions, and Key Explanations.
    - List Examples used in the text.
    - Detail Activities: categorize into Reading, Writing, Practice, and Discussion.
    - Focus on Grammar & Vocabulary (crucial for languages).
    - Compile Exercises (MCQs, Short Answer, Long Answer).
    - Create a concise Summary.

    CONTENT: "${content}"
    
    You MUST return EXCLUSIVELY a JSON object with this exact structure:
    {
        "lesson_title": "Primary Title",
        "syllabus_analysis": {
            "chapters": ["Chapter names"],
            "topic_breakdown": ["Specific sub-topics"],
            "skill_mapping": ["Mapped skills per topic"]
        },
        "objectives": ["Primary learning goals"],
        "theory": {
            "concepts": ["Key concepts"],
            "definitions": ["Important terms and meanings"],
            "explanations": ["Central explanations"]
        },
        "examples": ["Illustrative examples"],
        "activities": {
            "reading": ["Reading tasks"],
            "writing": ["Writing tasks"],
            "practice": ["Hands-on practice"],
            "discussion": ["Classroom discussion points"]
        },
        "grammar": ["Grammar rules or vocabulary words"],
        "exercises": ["Assessment questions"],
        "summary": "Quick recap"
    }`;

    try {
        const responseText = await getGeminiResponse(prompt);
        const firstBrace = responseText.indexOf('{');
        const lastBrace = responseText.lastIndexOf('}');

        if (firstBrace !== -1 && lastBrace !== -1) {
            const jsonStr = responseText.substring(firstBrace, lastBrace + 1);
            return JSON.parse(jsonStr);
        }
        throw new Error("Complex JSON extraction failed");
    } catch (error) {
        console.error("Core Engine Error:", error);
        throw error;
    }
};

/**
 * Generate structured data for educational diagrams
 * @param {string} topic - The topic for the diagram
 * @param {string} className - Student grade level (for complexity logic)
 * @param {string} preferredType - Optional preferred type (Cycle, FlowChart, Tree, Block)
 */
export const generateDiagramData = async (topic, className, preferredType = 'Auto') => {
    const API_KEY = getGroqApiKey();
    if (!API_KEY) throw Error("API Key missing");

    const classLevel = parseInt(className.replace(/\D/g, '')) || 5;
    const isLowerGrade = classLevel <= 5;

    const prompt = `Create a structured JSON for an educational diagram about: "${topic}".
    Target Class: ${className}.
    Requested Type: ${preferredType}.

    DIAGRAM TYPE LOGIC:
    - If preferredType is 'Auto', suggest the best type among: Cycle, FlowChart, Tree, Block.
    - Cycle: For repeating processes (e.g., Water Cycle). Arrange nodes in a circular pattern.
    - FlowChart: For step-by-step processes. Arrange nodes top-to-bottom or left-to-right.
    - Tree: For hierarchies (e.g., Classification, Family Tree). Arrange nodes top-down.
    - Block: For components/parts (e.g., Parts of a Plant). Arrange nodes around a central node or spread out.

    STYLE LOGIC:
    ${isLowerGrade ?
            "Style: 'playful'. Use many emojis (mandatory for every node), vibrant colors, friendly labels." :
            "Style: 'academic'. Minimal emojis, formal colors, structured arrows."}
    
    Return ONLY a JSON object with this exact structure:
    {
      "title": "Diagram Title",
      "type": "Cycle | FlowChart | Tree | Block",
      "nodes": [
        { "id": "1", "label": "Entity Name", "emoji": "🍎", "x": 100, "y": 100, "color": "#hex" }
      ],
      "edges": [
        { "from": "1", "to": "2", "label": "connection text" }
      ],
      "styleHint": "${isLowerGrade ? 'playful' : 'academic'}"
    }
    
    LAYOUT INSTRUCTIONS:
    - Distribute x between 50 and 700.
    - Distribute y between 50 and 500.
    - Ensure nodes don't overlap.
    - For ${isLowerGrade ? 'Class ' + className : 'Higher Grades'}, use appropriate complexity.`;

    try {
        const responseText = await getGeminiResponse(prompt);
        // Clean markdown if present
        const start = responseText.indexOf('{');
        const end = responseText.lastIndexOf('}');
        if (start !== -1 && end !== -1) {
            const jsonStr = responseText.substring(start, end + 1);
            return JSON.parse(jsonStr);
        }
        throw new Error("Diagram JSON parsing failed");
    } catch (error) {
        console.error("Diagram Generation Error:", error);
        throw error;
    }
};

/**
 * Generate a full worksheet based on extracted lesson intelligence
 */
export const generateWorksheetAI = async (lessonIntel, difficulty = 'Medium') => {
    const prompt = `Act as an expert Assessment Designer. Generate a comprehensive worksheet based on this lesson intelligence:
    
    LESSON DATA: ${JSON.stringify(lessonIntel)}
    DIFFICULTY: ${difficulty}
    
    TASK: Create a mixed assessment containing:
    1. 5 Multiple Choice Questions (MCQs) with 4 options and the correct answer.
    2. 5 Fill in the Blanks with answers.
    3. 3 Short Answer questions.
    4. 2 HOTS (Higher Order Thinking Skills) questions.
    
    Return EXCLUSIVELY a JSON array of objects with this structure:
    [
        { "id": 1, "type": "MCQ", "question": "...", "options": ["A", "B", "C", "D"], "answer": "..." },
        { "id": 6, "type": "FillInBlanks", "question": "... _____ ...", "answer": "..." },
        { "id": 11, "type": "ShortAnswer", "question": "..." },
        { "id": 14, "type": "HOTS", "question": "..." }
    ]
    `;

    try {
        const responseText = await getGeminiResponse(prompt);
        const start = responseText.indexOf('[');
        const end = responseText.lastIndexOf(']');
        if (start !== -1 && end !== -1) {
            const jsonStr = responseText.substring(start, end + 1);
            return JSON.parse(jsonStr);
        }
        throw new Error("Worksheet JSON parsing failed");
    } catch (error) {
        console.error("Worksheet Generation Error:", error);
        throw error;
    }
};

/**
 * Generate structured shape data for geometry drawing
 * @param {string} promptText - User's natural language description (e.g., "draw a triangle with base 5cm")
 */
export const generateShapeData = async (promptText) => {
    const prompt = `Act as a Geometry Expert. I will give you a description of a geometric shape or compound shape. 
    You must convert it into structured data for a Konva.js canvas (width: 800, height: 600).
    
    RULES:
    1. Scale: Assume 1cm = 30px.
    2. Coordinates: Place shapes roughly in the center (around x=400, y=300).
    3. Types supported: 'rect', 'circle', 'triangle', 'line', 'text'.
    4. Auto-labeling: Every side and angle should have a text label.
    5. Area: If mentioned, add a semi-transparent fill color.
    
    Return EXCLUSIVELY a JSON object with this structure:
    {
      "shapes": [
        {
          "type": "rect",
          "x": 300,
          "y": 200,
          "width": 150,
          "height": 90,
          "color": "#6366f1",
          "fill": "rgba(99, 102, 241, 0.2)",
          "label": "Rectangle 15cm x 9cm"
        },
        {
          "type": "text",
          "x": 300,
          "y": 180,
          "text": "15cm",
          "fontSize": 14,
          "color": "#1e293b"
        }
      ],
      "measurementsDetected": { "base": "15cm", "height": "9cm" }
    }
    
    USER REQUEST: "${promptText}"`;

    try {
        const responseText = await getGeminiResponse(prompt);
        const start = responseText.indexOf('{');
        const end = responseText.lastIndexOf('}');
        if (start !== -1 && end !== -1) {
            const jsonStr = responseText.substring(start, end + 1);
            return JSON.parse(jsonStr);
        }
        throw new Error("Shape JSON parsing failed");
    } catch (error) {
        console.error("Shape Generation Error:", error);
        throw error;
    }
};
