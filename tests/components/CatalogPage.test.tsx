import { render, screen } from "@testing-library/react";
import CatalogPage from "@/app/(public)/catalogo/page";
import { prisma } from "@/_lib/db";

jest.mock("@/_lib/db", () => ({ prisma: { product: { findMany: jest.fn() } } }));
jest.mock("next/navigation", () => ({ notFound: () => { throw new Error("not found"); } }));

it("queries only active products and renders price, stock and pagination", async () => {
  (prisma.product.findMany as jest.Mock).mockResolvedValue(
    Array.from({ length: 13 }, (_, index) => ({
      id: `${index}`, name: `Product ${index}`, description: null, imageUrl: null,
      price: 12.5, stock: index === 0 ? 0 : 1,
    })),
  );
  render(await CatalogPage({ searchParams: Promise.resolve({}) }));
  expect(prisma.product.findMany).toHaveBeenCalledWith(expect.objectContaining({
    where: { active: true }, skip: 0, take: 13,
  }));
  expect(screen.getByText("Product 0")).toBeInTheDocument();
  expect(screen.getByText("Agotado")).toBeInTheDocument();
  expect(screen.queryByText("Product 12")).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Siguiente" })).toHaveAttribute("href", "/catalogo?page=2");
});

it("handles an empty page and rejects invalid pagination", async () => {
  (prisma.product.findMany as jest.Mock).mockResolvedValue([]);
  render(await CatalogPage({ searchParams: Promise.resolve({ page: "2" }) }));
  expect(screen.getByText("No hay productos disponibles en esta página.")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Anterior" })).toHaveAttribute("href", "/catalogo?page=1");
  await expect(CatalogPage({ searchParams: Promise.resolve({ page: "-1" }) })).rejects.toThrow("not found");
});
