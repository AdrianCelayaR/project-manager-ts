import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import UserTable from "@/app/(admin)/admin/users/_components/UserTable";

const mockUsers = [
  {
    id: "1",
    email: "admin@test.com",
    name: "Admin User",
    active: true,
    role: { id: "r1", name: "admin" },
    createdAt: "2025-01-01T00:00:00.000Z",
  },
  {
    id: "2",
    email: "user@test.com",
    name: null,
    active: false,
    role: { id: "r2", name: "user" },
    createdAt: "2025-02-01T00:00:00.000Z",
  },
];

describe("UserTable", () => {
  const onEdit = jest.fn();
  const onDelete = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders table headers", () => {
    render(<UserTable users={mockUsers} onEdit={onEdit} onDelete={onDelete} />);
    expect(screen.getByText("Nombre")).toBeInTheDocument();
    expect(screen.getByText("Email")).toBeInTheDocument();
    expect(screen.getByText("Rol")).toBeInTheDocument();
    expect(screen.getByText("Estado")).toBeInTheDocument();
    expect(screen.getByText("Acciones")).toBeInTheDocument();
  });

  it("renders user rows", () => {
    render(<UserTable users={mockUsers} onEdit={onEdit} onDelete={onDelete} />);
    expect(screen.getByText("Admin User")).toBeInTheDocument();
    // Email appears both in mobile (under name) and in the desktop column
    expect(screen.getAllByText("admin@test.com").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("admin")).toBeInTheDocument();
    expect(screen.getByText("Activo")).toBeInTheDocument();

    expect(screen.getAllByText("user@test.com").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Inactivo")).toBeInTheDocument();
  });

  it("shows dash for users without name", () => {
    render(<UserTable users={mockUsers} onEdit={onEdit} onDelete={onDelete} />);
    expect(screen.getByText("—")).toBeInTheDocument();
  });

  it("shows empty state when no users", () => {
    render(<UserTable users={[]} onEdit={onEdit} onDelete={onDelete} />);
    expect(screen.getByText("No hay usuarios registrados")).toBeInTheDocument();
  });

  it("calls onEdit when edit button is clicked", () => {
    render(<UserTable users={mockUsers} onEdit={onEdit} onDelete={onDelete} />);
    const editButtons = screen.getAllByRole("button", { name: "Editar" });
    fireEvent.click(editButtons[0]);
    expect(onEdit).toHaveBeenCalledWith(mockUsers[0]);
  });

  it("calls onDelete when delete button is clicked", () => {
    render(<UserTable users={mockUsers} onEdit={onEdit} onDelete={onDelete} />);
    const deleteButtons = screen.getAllByRole("button", { name: "Eliminar" });
    fireEvent.click(deleteButtons[1]);
    expect(onDelete).toHaveBeenCalledWith("2");
  });
});
