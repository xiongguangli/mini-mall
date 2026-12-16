import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const categories = [
  { name: "数码电子", slug: "digital" },
  { name: "服饰鞋包", slug: "fashion" },
  { name: "家居生活", slug: "home" },
  { name: "食品饮料", slug: "food" },
];

type SeedProduct = {
  name: string;
  slug: string;
  description: string;
  price: number; // cents
  stock: number;
  categorySlug: string;
  imageSeed: string;
};

const products: SeedProduct[] = [
  { name: "无线蓝牙耳机 Pro", slug: "wireless-earbuds-pro", description: "主动降噪，续航 30 小时，支持快充与多设备连接。", price: 39900, stock: 50, categorySlug: "digital", imageSeed: "earbuds" },
  { name: "机械键盘 87 键", slug: "mechanical-keyboard-87", description: "热插拔轴体，RGB 背光，全键无冲，适合办公与游戏。", price: 29900, stock: 30, categorySlug: "digital", imageSeed: "keyboard" },
  { name: "智能手表 S2", slug: "smart-watch-s2", description: "心率血氧监测，5ATM 防水，14 天超长续航。", price: 59900, stock: 25, categorySlug: "digital", imageSeed: "watch" },
  { name: "便携移动电源 20000mAh", slug: "power-bank-20000", description: "双向快充 22.5W，双 USB + Type-C 三输出。", price: 12900, stock: 100, categorySlug: "digital", imageSeed: "powerbank" },
  { name: "纯棉圆领 T 恤", slug: "cotton-crew-tee", description: "新疆长绒棉，210g 重磅，多色可选，不易变形。", price: 8900, stock: 200, categorySlug: "fashion", imageSeed: "tshirt" },
  { name: "轻薄羽绒服", slug: "light-down-jacket", description: "90% 白鸭绒填充，防风防泼水，可收纳便携。", price: 49900, stock: 40, categorySlug: "fashion", imageSeed: "jacket" },
  { name: "帆布双肩包", slug: "canvas-backpack", description: "16 寸电脑隔层，防泼水面料，日常通勤百搭。", price: 16900, stock: 60, categorySlug: "fashion", imageSeed: "backpack" },
  { name: "北欧风陶瓷马克杯", slug: "nordic-ceramic-mug", description: "350ml 容量，哑光釉面，可微波炉加热。", price: 4900, stock: 150, categorySlug: "home", imageSeed: "mug" },
  { name: "香薰加湿器", slug: "aroma-humidifier", description: "300ml 水箱，静音运行，七彩夜灯，USB 供电。", price: 9900, stock: 80, categorySlug: "home", imageSeed: "humidifier" },
  { name: "记忆棉护颈枕", slug: "memory-foam-pillow", description: "慢回弹记忆棉，人体工学曲线，可拆洗枕套。", price: 15900, stock: 45, categorySlug: "home", imageSeed: "pillow" },
  { name: "云南小粒咖啡豆 500g", slug: "yunnan-coffee-beans", description: "中度烘焙，坚果与焦糖风味，新鲜烘焙发货。", price: 6800, stock: 120, categorySlug: "food", imageSeed: "coffee" },
  { name: "手工曲奇礼盒", slug: "cookie-gift-box", description: "四种口味，黄油含量 28%，独立小包装。", price: 8800, stock: 70, categorySlug: "food", imageSeed: "cookies" },
];

async function main() {
  // Demo accounts
  const adminPassword = await bcrypt.hash("admin123", 10);
  const userPassword = await bcrypt.hash("user123", 10);

  await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: { email: "admin@example.com", passwordHash: adminPassword, name: "管理员", role: "ADMIN" },
  });
  await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {},
    create: { email: "user@example.com", passwordHash: userPassword, name: "普通用户", role: "USER" },
  });

  // Categories
  const categoryMap = new Map<string, string>();
  for (const c of categories) {
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name },
      create: c,
    });
    categoryMap.set(c.slug, cat.id);
  }

  // Products
  for (const p of products) {
    const categoryId = categoryMap.get(p.categorySlug)!;
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        name: p.name,
        slug: p.slug,
        description: p.description,
        price: p.price,
        stock: p.stock,
        imageUrl: `https://picsum.photos/seed/${p.imageSeed}/600/600`,
        categoryId,
      },
    });
  }

  console.log(`Seeded ${categories.length} categories, ${products.length} products, 2 users.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
