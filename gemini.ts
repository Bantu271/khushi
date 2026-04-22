import { GoogleGenAI, Type } from "@google/genai";

export async function generateTeacherSummary(teacherName: string, subjectName: string, ratings: any, comments: string[]) {
  // Create a new instance right before the call to ensure it uses the latest key from the environment
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  
  const prompt = `
    Analyze the following feedback for teacher ${teacherName} teaching ${subjectName}.
    Ratings (out of 5):
    - Subject Knowledge: ${ratings.subjectKnowledge}
    - Teaching Method: ${ratings.teachingMethod}
    - Technical Skills: ${ratings.technicalSkills}
    - Interaction: ${ratings.interaction}
    - Doubt Solving: ${ratings.doubtSolving}
    - Classroom Behavior: ${ratings.classroomBehavior}

    Student Comments:
    ${comments.length > 0 ? comments.join('\n') : "No specific comments provided."}

    Generate a JSON response with:
    1. A short catchy caption (1 line)
    2. A summary of overall performance (2-3 sentences)
    3. Top 2 strengths
    4. Top 2 weaknesses or areas for improvement
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            caption: { type: Type.STRING },
            summary: { type: Type.STRING },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["caption", "summary", "strengths", "weaknesses"]
        }
      }
    });

    if (!response.text) {
      throw new Error("No response text from Gemini");
    }

    return JSON.parse(response.text);
  } catch (error: any) {
    console.error("Gemini Error:", error);
    
    // Check for specific platform errors
    if (error.message?.includes("Requested entity was not found")) {
      console.error("Project/Key association error detected.");
    }
    
    return null;
  }
}
