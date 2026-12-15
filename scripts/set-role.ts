/*
To promote someone locally, run:

npx tsx scripts/set-role.ts their_username ADMIN

To demote someone you can similarly run:

npx tsx scripts/set-role.ts their_username USER 

*/
import "dotenv/config";
import { prisma } from "../src/lib/prisma";

async function main() {
  const identifier = process.argv[2]?.trim().toLowerCase();
  const role = (process.argv[3] ?? "ADMIN").toUpperCase();

  if (!identifier || !["ADMIN", "USER"].includes(role)) {
    console.error(
      "Usage: npx tsx scripts/set-role.ts <username-or-email> [ADMIN|USER]",
    );
    process.exit(1);
  }

  const user = await prisma.user.findFirst({
    where: {
      OR: [
        { username: identifier },
        { email: { equals: identifier, mode: "insensitive" } },
      ],
    },
    select: { id: true, name: true, username: true, email: true, role: true },
  });

  if (!user) {
    console.error(`No user found matching "${identifier}".`);
    process.exit(1);
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { role },
    select: { username: true, email: true, role: true },
  });

  console.log(
    `Updated @${updated.username ?? updated.email} -> role: ${updated.role}`,
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
