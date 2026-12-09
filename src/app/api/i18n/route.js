import db from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const list = await db.i18nEntry.findMany();
    const map = {};
    list.forEach(item => {
      map[item.key] = {
        'zh-cn': item.zh,
        'en': item.en
      }
    })
    return NextResponse.json(map);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: '读取词条失败' }, { status: 500 });
  }
}

// POST 新增 / 编辑 / 删除
export async function POST(req) {
  const body = await req.json();
  const { action, key, zh, en } = body;
  try {
    if (action === 'save') {
      const exist = await db.i18nEntry.findUnique({ where: { key } });
      let row;
      if (exist) {
        row = await db.i18nEntry.update({
          where: { key },
          data: { zh, en }
        });
      } else {
        row = await db.i18nEntry.create({
          data: { key, zh, en }
        });
      }
      return NextResponse.json(row);
    }

    if (action === 'delete') {
      await db.i18nEntry.delete({ where: { key } });
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: '未知action' }, { status: 400 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: '操作失败' }, { status: 500 });
  }
}
