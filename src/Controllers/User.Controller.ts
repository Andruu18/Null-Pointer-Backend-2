import { Request, Response } from "express";
import { getMe, updateMe } from "../UseCases/user.useCases";

const getErrorStatus = (message: string) => {
  if (message === "USER_NOT_FOUND") return 404;
  if (message === "INVALID_USER_ID" || message === "INVALID_FIELD" || message === "EMPTY_UPDATE") {
    return 400;
  }
  return 500;
};

export const getProfileController = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ message: "UNAUTHORIZED" });
      return;
    }
    const user = await getMe(userId);
    res.status(200).json({ user });
  } catch (error) {
    const message = error instanceof Error ? error.message : "INTERNAL_ERROR";
    const status = getErrorStatus(message);
    res.status(status).json({ message });
  }
};

export const updateProfileController = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ message: "UNAUTHORIZED" });
      return;
    }
    const user = await updateMe(userId, req.body ?? {});
    res.status(200).json({ user });
  } catch (error) {
    const message = error instanceof Error ? error.message : "INTERNAL_ERROR";
    const status = getErrorStatus(message);
    res.status(status).json({ message });
  }
};