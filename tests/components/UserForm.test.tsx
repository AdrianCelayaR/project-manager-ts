import React from "react";
import { render, screen } from "@testing-library/react";
import UserForm from "@/app/(admin)/admin/users/_components/UserForm";

it("defaults to the non-administrator role for new users", () => {
  render(
    <UserForm
      roles={[{ id: "admin-id", name: "admin" }, { id: "user-id", name: "user" }]}
      onSubmit={jest.fn()}
      onCancel={jest.fn()}
    />
  );
  expect(screen.getByLabelText("Rol")).toHaveValue("user-id");
});
