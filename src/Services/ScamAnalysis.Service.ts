import { ScamAnalysis, ScamAnalysisModel } from "../Models/ScamAnalysis.Model";

const scamAnalysisServices = {
  create: async (scamAnalysis: ScamAnalysis) => {
    await ScamAnalysisModel.create(scamAnalysis);
  },
  countByUserSince: async (userId: string, since: Date): Promise<number> => {
    return await ScamAnalysisModel.countDocuments({
      user_id: userId,
      createdAt: { $gte: since },
    });
  },
};

export { scamAnalysisServices };
