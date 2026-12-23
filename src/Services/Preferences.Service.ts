import { Preferences, PreferencesModel } from "../Models/Preferences.Model";

const preferencesServices = {
  findByUser: async (user: string) => {
    return await PreferencesModel.findOne({ user });
  },
  save: async (user: string, data: Omit<Preferences, "user">) => {
    await PreferencesModel.findOneAndUpdate({ user }, data, { upsert: true, runValidators: true });
  },
};

export { preferencesServices };