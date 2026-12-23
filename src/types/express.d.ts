import { USER_ROLE } from "../Models/User.Model";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email?: string;
        role: USER_ROLE;
      };
    }
  }
}

export {};
