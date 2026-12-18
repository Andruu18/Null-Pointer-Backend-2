import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { USER_ROLE, UserRole } from "../Models/user.models";

export const auth = (req: Request, res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    res.status(401).json({ message: "UNAUTHORIZED" });
    return;
  }

  try {
    const token = header.slice(7);
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as {
      id: string;
      role: UserRole;
    };
    if (!Object.values(USER_ROLE).includes(decoded.role)) {
      res.status(401).json({ message: "UNAUTHORIZED" });
      return;
    }
    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch {
    res.status(401).json({ message: "UNAUTHORIZED" });
  }
};

export const authorizeRoles = (...roles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({ message: "FORBIDDEN" });
      return;
    }
    next();
  };
};
