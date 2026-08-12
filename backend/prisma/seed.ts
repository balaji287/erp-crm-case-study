import "dotenv/config";
import bcrypt from "bcrypt";
import { Role } from "../src/generated/prisma/client";
import { prisma } from "../src/utils/prisma";

async function main() {
  const users = [
    {
      name: "Admin User",
      email: "admin@demo.com",
      password: "Admin@123",
      role: Role.ADMIN,
    },
    {
      name: "Sales User",
      email: "sales@demo.com",
      password: "Sales@123",
      role: Role.SALES,
    },
    {
      name: "Warehouse User",
      email: "warehouse@demo.com",
      password: "Warehouse@123",
      role: Role.WAREHOUSE,
    },
    {
      name: "Accounts User",
      email: "accounts@demo.com",
      password: "Accounts@123",
      role: Role.ACCOUNTS,
    },
  ];

  for (const user of users) {
    const hashedPassword = await bcrypt.hash(user.password, 10);

    await prisma.user.upsert({
      where: {
        email: user.email,
      },
      update: {
        name: user.name,
        password: hashedPassword,
        role: user.role,
      },
      create: {
        name: user.name,
        email: user.email,
        password: hashedPassword,
        role: user.role,
      },
    });
  }

  console.log("✅ 4 demo users created successfully");
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });