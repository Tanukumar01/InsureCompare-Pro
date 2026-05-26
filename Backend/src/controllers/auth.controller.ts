import type { Request, Response } from "express";

import { authService } from "../services/auth.service.js";

export const authController = {
  async login(req: Request, res: Response) {
    const result = await authService.login(req.body.email, req.body.password);
    res.json(result);
  },

  async me(req: Request, res: Response) {
    res.json({
      user: req.user,
    });
  },
};
