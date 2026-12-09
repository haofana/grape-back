import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import { signToken } from '@/lib/jwt';
const prisma = new PrismaClient();

export async function POST(req) {
  const { username, password } = await req.json();
  const admin = await prisma.admin.findUnique({ where: { username } });
  if (!admin) return Response.json({ msg: "账号错误" }, { status: 401 });

  const ok = await bcrypt.compare(password, admin.password);
  if (!ok) return Response.json({ msg: "密码错误" }, { status: 401 });

  const token = await signToken({ adminId: admin.id });
  return Response.json({ success: true }, {
    headers: {
      "Set-Cookie": `token=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${2*60*60}`
    }
  })
}
