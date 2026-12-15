import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { APIError } from "better-auth/api";
import { prisma } from "./prisma";
import { INPUT_LIMITS } from "./validation";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      username: {
        type: "string",
        required: true,
        unique: true,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const cleanUsername = String(user.username || user.name || "")
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9_]/g, "");

          if (
            cleanUsername.length < INPUT_LIMITS.USERNAME_MIN ||
            cleanUsername.length > INPUT_LIMITS.USERNAME_MAX
          ) {
            throw new APIError("BAD_REQUEST", {
              message: `Username must be ${INPUT_LIMITS.USERNAME_MIN} to ${INPUT_LIMITS.USERNAME_MAX} characters (letters, numbers, or _).`,
            });
          }

          const existing = await prisma.user.findUnique({
            where: { username: cleanUsername },
            select: { id: true },
          });

          if (existing) {
            throw new APIError("BAD_REQUEST", {
              message: "Username is already taken.",
            });
          }

          return {
            data: {
              ...user,
              username: cleanUsername,
              name: cleanUsername,
            },
          };
        },
      },
      update: {
        before: async (user) => {
          const nextData: Record<string, unknown> = { ...user };

          if (typeof user.username === "string") {
            const cleanUsername = user.username
              .trim()
              .toLowerCase()
              .replace(/[^a-z0-9_]/g, "");

            if (
              cleanUsername.length < INPUT_LIMITS.USERNAME_MIN ||
              cleanUsername.length > INPUT_LIMITS.USERNAME_MAX
            ) {
              throw new APIError("BAD_REQUEST", {
                message: `Username must be ${INPUT_LIMITS.USERNAME_MIN} to ${INPUT_LIMITS.USERNAME_MAX} characters (letters, numbers, or _).`,
              });
            }

            const existing = await prisma.user.findFirst({
              where: {
                username: cleanUsername,
                ...(typeof user.id === "string"
                  ? { NOT: { id: user.id } }
                  : {}),
              },
              select: { id: true },
            });

            if (existing) {
              throw new APIError("BAD_REQUEST", {
                message: "Username is already taken.",
              });
            }

            nextData.username = cleanUsername;
          }

          if (typeof user.name === "string") {
            const cleanName = user.name.trim();
            if (
              !cleanName ||
              cleanName.length > INPUT_LIMITS.CHANNEL_NAME_MAX
            ) {
              throw new APIError("BAD_REQUEST", {
                message: `Name must be between 1 and ${INPUT_LIMITS.CHANNEL_NAME_MAX} characters.`,
              });
            }
            nextData.name = cleanName;
          }

          return { data: nextData };
        },
      },
    },
  },
});
