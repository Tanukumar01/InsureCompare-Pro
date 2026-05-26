import type { NextFunction, Request, Response } from "express";

import { userRepo } from "../repos/user.repo.js";
import { AppError } from "../utils/app-error.js";
import { verifyJwt } from "../utils/jwt.js";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: "admin";
      };
    }
  }
}

async function resolveUserFromToken(token: string | undefined) {
  if (!token) {
    throw new AppError("Authentication required", 401);
  }

  const payload = verifyJwt(token);
  const user = await userRepo.findById(payload.sub);

  if (!user) {
    throw new AppError("User not found", 401);
  }

  return {
    id: user.id,
    email: user.email,
    role: user.role,
  };
}

export async function authenticate(req: Request, _res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;

    req.user = await resolveUserFromToken(token);
    next();
  } catch (error) {
    next(error);
  }
}

export async function authenticateSse(req: Request, _res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    const headerToken = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
    const queryToken = typeof req.query.token === "string" ? req.query.token : undefined;

    // EventSource cannot set custom headers in browsers, so query token support is used here.
    req.user = await resolveUserFromToken(headerToken ?? queryToken);
    next();
  } catch (error) {
    next(error);
  }
}
