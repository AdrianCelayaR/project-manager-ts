import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import ProductForm from "@/app/(admin)/admin/products/_components/ProductForm";

it("clears optional product fields when editing", async () => {
  const onSubmit = jest.fn().mockResolvedValue(undefined);
  render(
    <ProductForm
      initialData={{ id: "1", name: "Product", description: "Description", price: 10, stock: 1, imageUrl: "https://example.com/image.png" }}
      onSubmit={onSubmit}
      onCancel={jest.fn()}
    />
  );
  fireEvent.change(screen.getByLabelText("Descripción"), { target: { value: "" } });
  fireEvent.change(screen.getByLabelText("URL de imagen (opcional)"), { target: { value: "" } });
  fireEvent.click(screen.getByRole("button", { name: "Actualizar" }));
  await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ description: null, imageUrl: null })));
});
