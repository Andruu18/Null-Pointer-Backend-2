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

