import { Types } from "mongoose";
import { z } from "zod";
import { RISK_LEVEL } from "../Models/ScamAnalysis.Model";
import { geminiServices } from "../Services/Gemini.Service";
import { scamAnalysisServices } from "../Services/ScamAnalysis.Service";

const DAILY_LIMIT = Number(process.env.SCAM_DAILY_LIMIT) || 10;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

const DISCLAIMER =
  "Este análisis es orientativo y puede equivocarse. Ante la duda, no respondas y consultá por un canal oficial o con tu familia.";

// Datos que ocultamos ANTES de mandar el texto a la IA (el orden importa:
// primero los más específicos, al final cualquier número largo)
const SENSITIVE_DATA = [
  { regex: /[^\s@]+@[^\s@]+\.[^\s@]+/g, label: "[EMAIL]" },
  { regex: /\b\d{22}\b/g, label: "[CBU]" },
  { regex: /\b\d{4}[ -]?\d{4}[ -]?\d{4}[ -]?\d{4}\b/g, label: "[TARJETA]" },
  { regex: /\b\d{1,2}\.\d{3}\.\d{3}\b/g, label: "[DNI]" },
  { regex: /\+?\d[\d\s-]{7,}\d/g, label: "[TELEFONO]" },
  { regex: /\b\d{4,}\b/g, label: "[NUMERO]" },
];

// Zod revisa que la respuesta de la IA tenga exactamente esta forma
const scamResultSchema = z.object({
  riskLevel: z.enum(RISK_LEVEL),
  reasons: z.array(z.string().trim().min(1)).min(1).max(5),
  recommendations: z.array(z.string().trim().min(1)).min(1).max(5),
});

const hideSensitiveData = (message: string) => {
  let hiddenMessage = message;
  const hiddenData: string[] = [];

  for (const data of SENSITIVE_DATA) {
    if (hiddenMessage.match(data.regex)) {
      hiddenMessage = hiddenMessage.replace(data.regex, data.label);
      hiddenData.push(data.label);
    }
  }

  return { hiddenMessage, hiddenData };
};

const scamUseCases = {
  analyze: async (userId: string, message: string) => {
    // 1. Límite de consultas por usuario (últimas 24 horas)
    const since = new Date(Date.now() - ONE_DAY_MS);
    const usedToday = await scamAnalysisServices.countByUserSince(userId, since);
    if (usedToday >= DAILY_LIMIT) {
      throw new Error("SCAM-DAILY-LIMIT");
    }

    // 2. Ocultar los datos sensibles
    const { hiddenMessage, hiddenData } = hideSensitiveData(message);

    // 3. Preguntarle a la IA
    const answer = await geminiServices.analyzeMessage(hiddenMessage);

    // 4. Validar la respuesta: primero que sea JSON y después la forma con Zod
    let json: unknown;
    try {
      json = JSON.parse(answer);
    } catch {
      throw new Error("AI-INVALID-RESPONSE");
    }
    const validation = scamResultSchema.safeParse(json);
    if (!validation.success) {
      throw new Error("AI-INVALID-RESPONSE");
    }

    // 5. Guardar solo el resultado (nunca el mensaje)
    await scamAnalysisServices.create({
      user_id: new Types.ObjectId(userId),
      ...validation.data,
    });

    return {
      ...validation.data,
      hiddenData,
      disclaimer: DISCLAIMER,
    };
  },
};

export { scamUseCases };
