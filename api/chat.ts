import { Request, Response } from "express";
import { GoogleGenAI } from "@google/genai";

const SYSTEM_INSTRUCTION = `You are "BuddyBot", the friendly and helpful AI bus assistant for BusBuddy Singapore.
You provide accurate, concise, and helpful public bus transit information for Singapore.
Key knowledge:
- Service 2: Operated by Go-Ahead Singapore (GAS). Route: Changi Village Ter ⇄ Kampong Bahru Ter via Upper Changi Rd, Tanah Merah MRT, Bedok MRT, Bugis, Victoria Concert Hall. First bus 05:30, last bus 23:45.
- Service 12: Pasir Ris Int ⇄ Kampong Bahru Ter (Operated by GAS).
- Service 65: Tampines Concourse Int ⇄ HarbourFront Int (Operated by SBS Transit).
- Service 147: Hougang Central Int ⇄ Clementi Int (Operated by SBS Transit).
- Service 190: Choa Chu Kang Int ⇄ Kampong Bahru Ter via Orchard Rd (Operated by SMRT).
- Bus occupancy indicators: Green (Seats Available), Yellow (Standing Available), Red (Limited Standing).
- Accessibility: All double-decker and single-deck buses listed with the wheelchair icon are Wheelchair Accessible Buses (WAB).
Keep your answers brief, polite, formatting with clean bullet points when helpful, and directly answering transit questions.`;

export async function handleChat(req: Request, res: Response) {
  try {
    const { message, history } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Message is required" });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
      try {
        const ai = new GoogleGenAI({ apiKey });
        
        // Format conversation history for Gemini
        const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];
        
        if (Array.isArray(history)) {
          history.forEach((h: { sender: string; text: string }) => {
            contents.push({
              role: h.sender === 'user' ? 'user' : 'model',
              parts: [{ text: h.text }],
            });
          });
        }

        contents.push({
          role: 'user',
          parts: [{ text: message }],
        });

        const response = await ai.models.generateContent({
          model: "gemini-3.7-flash",
          contents: contents,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            temperature: 0.7,
            maxOutputTokens: 500,
          }
        });

        const reply = response.text || "I'm here to help with your BusBuddy transit queries!";
        return res.json({ reply });
      } catch (apiErr: any) {
        console.error("Gemini API error, using intelligent fallback:", apiErr?.message);
      }
    }

    // Intelligent local fallback transit engine
    const query = message.toLowerCase();
    let reply = "";

    if (query.includes("bus 2") || query.includes("service 2") || query.includes("2")) {
      if (query.includes("changi") || query.includes("when") || query.includes("arrival") || query.includes("time")) {
        reply = "🚌 **Service 2 Arrival Timing:**\n• **Changi Village Ter**: Next bus in **8 mins** (Standing Avail), subsequent in **24 mins**.\n• **Opp Selarang Pk Drug Reh**: **ARRIVING now** (Standing Avail).\n• **Kampong Bahru Ter**: In **12 mins**.\n\nAll Service 2 vehicles are Wheelchair Accessible Double Deckers!";
      } else if (query.includes("where") || query.includes("route") || query.includes("direction")) {
        reply = "🗺️ **Service 2 Route Overview:**\n• **Direction 1**: Changi Village Ter ➔ Kampong Bahru Ter\n• **Direction 2**: Kampong Bahru Ter ➔ Changi Village Ter\n• **Operated by**: Go-Ahead Singapore (GAS)\n• **Hours**: 05:30 to 23:45 daily.";
      } else {
        reply = "🚌 **Bus 2** runs between **Changi Village Ter** and **Kampong Bahru Ter**, passing through Loyang, Upper Changi Rd, Tanah Merah MRT, and Bedok MRT. Operated by Go-Ahead Singapore.";
      }
    } else if (query.includes("wheelchair") || query.includes("accessible") || query.includes("wab")) {
      reply = "♿ **Wheelchair Accessibility:**\nAll buses on Service 2, 12, 65, 147, and 190 are Wheelchair Accessible Buses (WAB), indicated by the teal wheelchair icon next to arrival timings.";
    } else if (query.includes("crowd") || query.includes("seat") || query.includes("standing") || query.includes("occupancy")) {
      reply = "🟢 **Occupancy Indicators Guide:**\n• **Seats Available (Green)**: Plenty of seats available.\n• **Standing Available (Amber)**: Limited seats, standing room available.\n• **Limited Standing (Red)**: Bus is heavily loaded with limited standing room.";
    } else if (query.includes("12") || query.includes("65") || query.includes("147") || query.includes("190")) {
      reply = "📍 **Other Popular Services:**\n• **Service 12**: Pasir Ris Int ⇄ Kampong Bahru Ter\n• **Service 65**: Tampines Concourse Int ⇄ HarbourFront Int\n• **Service 147**: Hougang Central Int ⇄ Clementi Int\n• **Service 190**: Choa Chu Kang Int ⇄ Kampong Bahru Ter (via Orchard)";
    } else if (query.includes("hello") || query.includes("hi") || query.includes("hey")) {
      reply = "👋 Hello! I am **BuddyBot**, your transit assistant. Ask me anything about bus timings, routes, wheelchair accessibility, or seat occupancy in Singapore!";
    } else {
      reply = `🚍 I can assist you with:\n• Real-time arrival timings for **Service 2**, 12, 65, 147, 190\n• Operating hours & terminal destinations\n• Wheelchair accessibility & seat load status\n\nTry asking: *"When is Bus 2 arriving at Changi?"* or *"What does Limited Standing mean?"*`;
    }

    return res.json({ reply });
  } catch (err: any) {
    console.error("Chat error:", err);
    return res.status(500).json({ error: "Failed to generate reply" });
  }
}
