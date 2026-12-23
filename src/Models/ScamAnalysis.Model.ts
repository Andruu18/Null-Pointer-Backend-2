import { model, Schema, Types } from "mongoose";

enum RISK_LEVEL {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
}

// Guardamos solo el resultado del análisis, nunca el mensaje original
interface ScamAnalysis {
  user_id: Types.ObjectId;
  riskLevel: RISK_LEVEL;
  reasons: string[];
  recommendations: string[];
}

const scamAnalysisSchema = new Schema<ScamAnalysis>(
  {
    user_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
    riskLevel: {
      type: String,
      enum: Object.values(RISK_LEVEL),
      required: true,
    },
    reasons: { type: [String], required: true },
    recommendations: { type: [String], required: true },
  },
  { timestamps: true },
);

// Para contar rápido las consultas de un usuario en las últimas 24 horas
scamAnalysisSchema.index({ user_id: 1, createdAt: -1 });

const ScamAnalysisModel = model<ScamAnalysis>(
  "ScamAnalysis",
  scamAnalysisSchema,
);

export type { ScamAnalysis };
export { RISK_LEVEL, ScamAnalysisModel };
