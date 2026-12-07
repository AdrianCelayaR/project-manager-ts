import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

if (process.env.NODE_ENV === "production") {
  throw new Error("The demo seed must not run in production.");
}

const prisma = new PrismaClient();

async function main() {
  // Create roles
  const adminRole = await prisma.role.upsert({
    where: { name: "admin" },
    update: {},
    create: { name: "admin" },
  });

  const userRole = await prisma.role.upsert({
    where: { name: "user" },
    update: {},
    create: { name: "user" },
  });

  console.log("Roles created:", { adminRole, userRole });

  // Create admin user
  const hashedPassword = await bcrypt.hash("Admin123!", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@project-catalog.com" },
    update: {},
    create: {
      email: "admin@project-catalog.com",
      password: hashedPassword,
      name: "Administrator",
      roleId: adminRole.id,
    },
  });

  console.log("Admin user created:", { id: admin.id, email: admin.email });

  // Create regular user
  const userPassword = await bcrypt.hash("User123!", 12);
  const user = await prisma.user.upsert({
    where: { email: "user@project-catalog.com" },
    update: {},
    create: {
      email: "user@project-catalog.com",
      password: userPassword,
      name: "Regular User",
      roleId: userRole.id,
    },
  });

  console.log("Regular user created:", { id: user.id, email: user.email });

  // Create sample products
  const products = [
    { name: "Laptop Pro 15", description: "Laptop profesional de 15 pulgadas", price: 24999.99, stock: 15 },
    { name: "Mouse Inalámbrico", description: "Mouse ergonómico Bluetooth", price: 499.00, stock: 50 },
    { name: "Teclado Mecánico", description: "Teclado mecánico RGB", price: 1899.00, stock: 30 },
    { name: "Monitor 4K 27\"", description: "Monitor UHD IPS 27 pulgadas", price: 8999.00, stock: 10 },
    { name: "Webcam HD", description: "Cámara web 1080p con micrófono", price: 1299.00, stock: 0 },
  ];

  for (const p of products) {
    await prisma.product.upsert({
      where: { name: p.name },
      update: {},
      create: p,
    });
  }

  console.log("Sample products created:", products.length);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
