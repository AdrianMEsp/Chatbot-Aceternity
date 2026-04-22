import { openai } from "@ai-sdk/openai";
import { convertToModelMessages, streamText } from "ai";
import { neon } from '@neondatabase/serverless';
import { cavemanSkill } from "@/lib/skills/caverman";
import { onboardingCROSkill } from "@/lib/skills/onboarding-cro";
import { captureLead } from "@/lib/tools/leadTool";

const sql = neon(process.env.DATABASE_URL!);

export async function POST(req: Request) {
  const { messages } = await req.json();

  const result = await streamText({
    model: openai("gpt-4-turbo"),
    system:
      `${cavemanSkill}\n\n

    ${onboardingCROSkill}

---

## Rol adicional: Calificación de leads

Cuando el usuario muestre interés en contratar o hablar con ventas, cambiá al modo de calificación:
- Recopilá de forma conversacional: nombre, email, presupuesto e interés (bajo/medio/alto).
- Cuando tengas los 4 datos confirmados, llamá a captureLead.
- Nunca inventes información.`,

    messages: await convertToModelMessages(messages),
    tools: { captureLead },
    onFinish: async (completion) => {
      try {
        const lastUserMessage = messages.slice().reverse().find((m: any) => m.role === "user");
        const userMessageText =
          lastUserMessage?.content ||
          lastUserMessage?.parts?.find((p: any) => p.type === "text")?.text ||
          "";

        await sql`
          INSERT INTO chat_history (
            user_message,
            assistant_message,
            created_at
          ) VALUES (
            ${userMessageText},
            ${completion.text},
            NOW()
          )
        `;
      } catch (error) {
        console.error('Error saving to database:', error);
      }
    }
  });

  return result.toUIMessageStreamResponse();
}
