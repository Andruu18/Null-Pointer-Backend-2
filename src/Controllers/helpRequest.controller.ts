import { Request, Response } from "express";
import {
  createHelpRequestUseCase,
  getHelpRequestStatusUseCase,
  getLatestHelpRequestStatusUseCase,
  updateHelpRequestStatusUseCase,
} from "../UseCases/helpRequest.useCases";

const getErrorStatus = (message: string) => {
  if (message === "HELP_REQUEST_NOT_FOUND") return 404;
  if (message === "FORBIDDEN") return 403;
  if (
    message === "INVALID_ID" ||
    message === "INVALID_TYPE" ||
    message === "INVALID_STATUS" ||
    message === "INVALID_USER_ID" ||
    message === "INVALID_ASSIGNED_TO"
  ) {
    return 400;
  }
  return 500;
};

export const createHelpRequestController = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ message: "UNAUTHORIZED" });
      return;
    }
    const { type, notes, alternativePhone } = req.body ?? {};
    const request = await createHelpRequestUseCase(userId, type, notes, alternativePhone);
    res.status(201).json({ request });
  } catch (error) {
    const message = error instanceof Error ? error.message : "INTERNAL_ERROR";
    res.status(getErrorStatus(message)).json({ message });
  }
};

export const getHelpRequestStatusController = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ message: "UNAUTHORIZED" });
      return;
    }
    const id = typeof req.params.id === "string" ? req.params.id : req.params.id?.[0];
    if (!id) {
      res.status(400).json({ message: "INVALID_ID" });
      return;
    }
    const request = await getHelpRequestStatusUseCase(id, userId, req.user?.role);
    res.status(200).json({ request });
  } catch (error) {
    const message = error instanceof Error ? error.message : "INTERNAL_ERROR";
    res.status(getErrorStatus(message)).json({ message });
  }
};

export const getLatestHelpRequestStatusController = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ message: "UNAUTHORIZED" });
      return;
    }
    const type = typeof req.query.type === "string" ? req.query.type : undefined;
    const request = await getLatestHelpRequestStatusUseCase(userId, type);
    res.status(200).json({ request });
  } catch (error) {
    const message = error instanceof Error ? error.message : "INTERNAL_ERROR";
    res.status(getErrorStatus(message)).json({ message });
  }
};

export const updateHelpRequestStatusController = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ message: "UNAUTHORIZED" });
      return;
    }
    const id = typeof req.params.id === "string" ? req.params.id : req.params.id?.[0];
    if (!id) {
      res.status(400).json({ message: "INVALID_ID" });
      return;
    }
    const { status, assignedTo } = req.body ?? {};
    const request = await updateHelpRequestStatusUseCase(id, userId, status, assignedTo);
    res.status(200).json({ request });
  } catch (error) {
    const message = error instanceof Error ? error.message : "INTERNAL_ERROR";
    res.status(getErrorStatus(message)).json({ message });
  }
};
