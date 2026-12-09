import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

// 构建树形
function buildTree(items, parentId=null) {
  return items.filter(i=>i.parentId === parentId).map(i=>({
    ...i, children: buildTree(items, i.id)
  }))
}

export async function GET() {
  const all = await prisma.menu.findMany({ orderBy: { sort: 'asc' } });
  return Response.json(buildTree(all));
}

export async function POST(req) {
  const body = await req.json();
  const data = await prisma.menu.create({ data: body });
  return Response.json(data);
}
