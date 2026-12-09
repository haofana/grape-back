import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const TYPE_WHITELIST = ['TEXT', 'VARCHAR(255)', 'INT', 'BIGINT', 'NUMERIC', 'BOOLEAN', 'TIMESTAMPTZ'];

export async function POST(req) {
  try {
    // 鉴权在这里加（读取token、校验session）
    // const authOk = await checkAdmin(req);
    // if (!authOk) return Response.json({msg:'无权限'}, {status:403})

    const { tableName, labelZh, labelEn, columns } = await req.json();

    if (!/^[a-z0-9_]+$/.test(tableName)) {
      return Response.json({ msg: '表名只能小写字母、数字、下划线' }, { status: 400 });
    }

    // 判断表是否已存在
    const existCheck = await prisma.$queryRaw`
      SELECT table_name FROM information_schema.tables
      WHERE table_schema='public' AND table_name=${tableName}
    `;
    if (existCheck.length > 0) {
      return Response.json({ msg: `表 ${tableName} 已经存在！` }, { status: 400 });
    }

    const colSqlList = [];
    for (const c of columns) {
      const { name, pgType, nullable } = c;
      if (!/^[a-z0-9_]+$/.test(name)) {
        throw new Error(`字段 ${name} 名称非法`);
      }
      if (!TYPE_WHITELIST.includes(pgType)) {
        throw new Error(`不支持类型：${pgType}`);
      }
      const nullStr = nullable ? 'NULL' : 'NOT NULL';
      colSqlList.push(`"${name}" ${pgType} ${nullStr}`);
    }
    colSqlList.unshift(`"id" CUID PRIMARY KEY`);

    const createSql = `CREATE TABLE "${tableName}" ( ${colSqlList.join(', ')} );`;
    await prisma.$queryRawUnsafe(createSql);

    const columnsJson = JSON.stringify(columns.map(c => ({
      field: c.name,
      titleZh: c.labelZh,
      titleEn: c.labelEn,
      width: c.width || 150,
      searchable: !!c.searchable
    })));

    await prisma.tableMeta.create({
      data: {
        tableName,
        labelZh,
        labelEn,
        columnsJson
      }
    });

    return Response.json({ success: true, msg: '创建成功' });
  } catch (e) {
    console.error(e);
    return Response.json({ success: false, msg: e.message }, { status: 400 });
  }
}
