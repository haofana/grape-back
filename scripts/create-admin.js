const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const prisma = new PrismaClient();

async function main() {
  const hash = await bcrypt.hash("admin123456", 10);
  const admin = await prisma.admin.upsert({
    where: { username: "admin" },
    update: { password: hash },
    create: { username: "admin", password: hash }
  });
  console.log("管理员创建完成：", admin.username);
}
main().catch(e => console.error(e)).finally(() => prisma.$disconnect());
