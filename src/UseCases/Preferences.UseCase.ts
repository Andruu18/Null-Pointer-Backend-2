import { Preferences } from "../Models/Preferences.Model";
import { preferencesServices } from "../Services/Preferences.Service";

type PreferencesData = Omit<Preferences, "user">;

const preferencesUseCases = {
  // null: la persona todavía no eligió nada
  get: async (userId: string): Promise<PreferencesData | null> => {
    const saved = await preferencesServices.findByUser(userId);
    if (!saved) return null;
    const { fontSize, highContrast, darkMode, readAloud } = saved;
    return { fontSize, highContrast, darkMode, readAloud };
  },

  save: async (userId: string, data: PreferencesData) => {
    await preferencesServices.save(userId, data);
  },
};

export { preferencesUseCases };