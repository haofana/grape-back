import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

export async function PATCH(req, { params }) {
  try {
    const body = await req.json();
    const { id } = await params;

    const item = await prisma.menu.update({
      where: { id },
      data: body
    });
    return Response.json(item);
  } catch (err) {
    console.error(err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(req, { params }) {
  try {
    const body = await req.json();
    const { id } = await params;
    const item = await prisma.menu.update({
      where: { id },
      data: body
    });
    return Response.json(item);
  } catch (err) {
    console.error(err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const { id } = await params;
    await prisma.menu.delete({
      where: { id }
    });
    return Response.json({ success: true });
  } catch (err) {
    console.error(err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
