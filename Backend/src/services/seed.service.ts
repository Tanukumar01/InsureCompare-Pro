import { randomUUID } from "node:crypto";

import { env } from "../config/env.js";
import { userRepo } from "../repos/user.repo.js";
import { hashPassword } from "../utils/password.js";

export async function ensureSeedUser() {
  const existingUser = await userRepo.findByEmail(env.TEST_USER_EMAIL);
  const passwordHash = await hashPassword(env.TEST_USER_PASSWORD);

  if (!existingUser) {
    await userRepo.create({
      id: randomUUID(),
      email: env.TEST_USER_EMAIL,
      passwordHash,
      role: "admin",
    });
    return;
  }

  await userRepo.updatePassword(existingUser.id, passwordHash);
}
