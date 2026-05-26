import { AppError } from "../utils/app-error.js";
import { signJwt } from "../utils/jwt.js";
import { verifyPassword } from "../utils/password.js";
import { userRepo } from "../repos/user.repo.js";

export const authService = {
  async login(email: string, password: string) {
    const user = await userRepo.findByEmail(email);

    if (!user) {
      throw new AppError("Invalid email or password", 401);
    }

    const passwordMatches = await verifyPassword(password, user.passwordHash);

    if (!passwordMatches) {
      throw new AppError("Invalid email or password", 401);
    }

    return {
      token: signJwt({
        sub: user.id,
        email: user.email,
        role: user.role,
      }),
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    };
  },
};
