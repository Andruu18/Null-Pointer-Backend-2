import { cloudinary } from "../Config/cloudinary";

const FOLDER = "cerca/avatars";

const assertConfigured = () => {
  const { cloud_name, api_key, api_secret } = cloudinary.config();
  if (!cloud_name || !api_key || !api_secret) throw new Error("CLOUDINARY-NOT-CONFIGURED");
};

const cloudinaryServices = {

  uploadAvatar: async (userId: string, image: string) => {
    assertConfigured();
    const result = await cloudinary.uploader.upload(image, {
      folder: FOLDER,
      public_id: userId,
      overwrite: true,
      invalidate: true,
      resource_type: "image",
      timeout: 15_000,
    });
    return result.secure_url;
  },

  deleteAvatar: async (userId: string) => {
    assertConfigured();
    await cloudinary.uploader.destroy(`${FOLDER}/${userId}`, { invalidate: true });
  },
};

export { cloudinaryServices };