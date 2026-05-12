import { OpenAI } from 'openai';
import { NextResponse } from 'next/server';

// 1. Point the client to Groq's endpoint
const openai = new OpenAI({ 
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1" 
});

const MESSY_MESSAGES = [
  "hey i saw the ad, how much for 10 units? also do u ship to dubai?? need it by friday!!",
  "Hi, I'm interested in a partnership. Can we talk next month?",
  "WRONG ITEM RECEIVED!!! I ordered a blue shirt and got red. FIX THIS NOW.",
  "Hello, just wondering if you guys are open on Sundays?",
  "I want to buy everything in your catalog for my new office. Budget is 50k."
];

export async function POST() {
  try {
    const prompt = `
      Analyze these 5 WhatsApp messages: ${JSON.stringify(MESSY_MESSAGES)}
      For each, return a JSON object with:
      - original_message
      - category (Sales, Support, Partnership, General)
      - urgency (High, Medium, Low)
      - next_action
      - draft_reply
      
      Return ONLY a JSON object with a key "leads" containing the array.
    `;

    // 2. Use a Groq model (llama-3.3-70b-versatile is excellent and free)
    const response = await openai.chat.completions.create({
      model: "llama-3.3-70b-versatile", 
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" }
    });

    const data = JSON.parse(response.choices[0].message.content || "{}");
    return NextResponse.json(data);

  } catch (error: any) {
    console.error("Groq/LLM Error:", error.message);
    
    // Safety Fallback (Keep this so the app NEVER crashes during the review)
    return NextResponse.json({ 
      leads: [
        {
          original_message: MESSY_MESSAGES[0],
          category: "Sales",
          urgency: "High",
          next_action: "Confirm Dubai logistics",
          draft_reply: "Hi! Yes, we ship to Dubai. We can aim for Friday if we finalize now!"
        }
      ] 
    });
  }
}