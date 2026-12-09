const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {

  // 读取全部一级菜单，构建 nameEn -> id 映射表
  const parentMenus = await prisma.menu.findMany({
    where: { parentId: null }
  })
  const parentMap = {}
  parentMenus.forEach(p=>{
    parentMap[p.nameEn] = p.id
  })
  console.log('父菜单映射表：', parentMap)

  // ========== 二级菜单 ==========
  const childMenuList = [
    // 表型组 Phenomics
    { name: "果实综合性状", nameEn: "FruitTraits", icon: "AppleOutlined", path: "/phenomics/fruit-traits", sort: 1, parentNameEn:"Phenomics" },
    { name: "茎叶综合性状", nameEn: "LeafTraits", icon: "BranchOutlined", path: "/phenomics/leaf-traits", sort: 2, parentNameEn:"Phenomics" },

    // GWAS GWAS
    { name: "果实颜色", nameEn: "FruitColor", icon: "BgColorsOutlined", path: "/gwas/fruit-color", sort: 1, parentNameEn:"GWAS" },
    { name: "果实硬度", nameEn: "FruitFirmness", icon: "ScanOutlined", path: "/gwas/fruit-firmness", sort: 2, parentNameEn:"GWAS" },
    { name: "纤维素", nameEn: "FruitCellulose", icon: "SisternodeOutlined", path: "/gwas/fruit-cellulose", sort: 3, parentNameEn:"GWAS" },
    { name: "腺毛绒毛性状", nameEn: "GlandularTrichome", icon: "BugOutlined", path: "/gwas/trichome", sort: 4, parentNameEn:"GWAS" },
    { name: "营养器官着色", nameEn: "OrganColoration", icon: "PaintOutlined", path: "/gwas/organ-color", sort: 5, parentNameEn:"GWAS" },
    { name: "基因ID的统一化", nameEn: "GeneIdHarmonization", icon: "KeyOutlined", path: "/gwas/gene-id", sort: 6, parentNameEn:"GWAS" },

    // 转录组 Transcript 【注意：一级菜单nameEn是Transcript，不是Transcription】
    { name: "果实发育", nameEn: "GrapeDevelopment", icon: "RiseOutlined", path: "/transcript/grape-dev", sort: 1, parentNameEn:"Transcript" },
    { name: "果实香气", nameEn: "GrapeAroma", icon: "SmileOutlined", path: "/transcript/grape-aroma", sort: 2, parentNameEn:"Transcript" },
    { name: "果实涩味", nameEn: "GrapeAstringency", icon: "TasteOutlined", path: "/transcript/grape-astringency", sort: 3, parentNameEn:"Transcript" },
    { name: "果实硬度", nameEn: "GrapeFirmness", icon: "ScanOutlined", path: "/transcript/grape-firmness", sort: 4, parentNameEn:"Transcript" },
    { name: "糖酸代谢", nameEn: "SugarAcidMetabolism", icon: "LabOutlined", path: "/transcript/sugar-acid", sort: 5, parentNameEn:"Transcript" },
    { name: "果实形状", nameEn: "FruitShape", icon: "CropOutlined", path: "/transcript/fruit-shape", sort: 6, parentNameEn:"Transcript" },

    // 代谢组 Metabolism
    { name: "寒香蜜-非挥发", nameEn: "RelianceNonVolatile", icon: "DropletOutlined", path: "/metabolism/reliance-nonvolatile", sort: 1, parentNameEn:"Metabolism" },
    { name: "寒香蜜-挥发", nameEn: "RelianceVolatile", icon: "CloudOutlined", path: "/metabolism/reliance-volatile", sort: 2, parentNameEn:"Metabolism" },
    { name: "葡之梦、丛林玫瑰、茉莉香", nameEn: "CultivarSet", icon: "TeamOutlined", path: "/metabolism/cultivar", sort: 3, parentNameEn:"Metabolism" },

    // 工具 Tool
    { name: "Blast", nameEn: "Blast", icon: "SearchOutlined", path: "/tool/blast", sort: 1, parentNameEn:"Tool" },
    { name: "GO富集分析", nameEn: "GOEnrichment", icon: "BarChartOutlined", path: "/tool/go", sort: 2, parentNameEn:"Tool" },
    { name: "KEGG富集分析", nameEn: "KEGGEnrichment", icon: "PieChartOutlined", path: "/tool/kegg", sort: 3, parentNameEn:"Tool" },
  ]

  // 循环插入二级菜单
  for(const item of childMenuList){
    const parentId = parentMap[item.parentNameEn]
    if(!parentId){
      console.warn(`⚠️找不到父菜单: ${item.name} parentNameEn=${item.parentNameEn},跳过`)
      continue
    }
    const data = {
      name: item.name,
      nameEn: item.nameEn,
      icon: item.icon,
      path: item.path,
      sort: item.sort,
      parentId: parentId
    }
    await prisma.menu.upsert({
      where:{ nameEn: item.nameEn },
      update: data,
      create: data
    })
    console.log(`✅ 已处理二级菜单：${item.name}`)
  }

  console.log('🎉 全部二级菜单处理完成！')
}

main()
  .catch(e=>{
    console.error('❌报错：',e)
  })
  .finally(async ()=>{
    await prisma.$disconnect()
  })
// main().catch(e=>console.error(e)).finally(async ()=>await prisma.$disconnect())
