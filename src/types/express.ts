import { USER_ROLE } from "../Models/User.Model";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email?: string;
        role?: USER_ROLE;
      };
      membership?: { role: USER_ROLE; isAdmin: boolean };
      personId?: string;
    }
  }
}

export {};