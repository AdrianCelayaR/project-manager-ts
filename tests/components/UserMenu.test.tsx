import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

// Mock next/navigation
const mockPush = jest.fn();
const mockRefresh = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    refresh: mockRefresh,
  }),
}));

// Mock next/link
jest.mock("next/link", () => {
  return function MockLink({ href, children, ...props }: { href: string; children: React.ReactNode; [key: string]: unknown }) {
    return <a href={href} {...props}>{children}</a>;
  };
});

const mockLogoutAndRedirect = jest.fn(() => Promise.resolve());
jest.mock("@/_lib/auth/logout-client", () => ({
  logoutAndRedirect: () => mockLogoutAndRedirect(),
}));

import UserMenu from "@/_components/layout/UserMenu";

describe("UserMenu", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  it("renders initials and email", () => {
    render(<UserMenu email="admin@test.com" role="admin" />);
    expect(screen.getByText("AD")).toBeInTheDocument();
    expect(screen.getByText("admin@test.com")).toBeInTheDocument();
  });

  it("opens dropdown on click", () => {
    render(<UserMenu email="admin@test.com" role="admin" />);
    const trigger = screen.getByRole("button", { expanded: false });
    fireEvent.click(trigger);
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(screen.getByText("Panel Admin")).toBeInTheDocument();
    expect(screen.getByText("Cerrar sesión")).toBeInTheDocument();
  });

  it("shows admin link only for admin role", () => {
    const { unmount } = render(<UserMenu email="user@test.com" role="user" />);
    fireEvent.click(screen.getByRole("button"));
    expect(screen.queryByText("Panel Admin")).not.toBeInTheDocument();
    unmount();

    render(<UserMenu email="admin@test.com" role="admin" />);
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByText("Panel Admin")).toBeInTheDocument();
  });

  it("calls logout API and redirects on logout click", async () => {
    render(<UserMenu email="admin@test.com" role="admin" />);
    fireEvent.click(screen.getByRole("button"));
    fireEvent.click(screen.getByText("Cerrar sesión"));

    await waitFor(() => {
      expect(mockLogoutAndRedirect).toHaveBeenCalledTimes(1);
    });
  });

  it("reports a failed logout instead of implying the session ended", async () => {
    mockLogoutAndRedirect.mockRejectedValueOnce(new Error("Logout failed"));
    render(<UserMenu email="admin@test.com" role="admin" />);
    fireEvent.click(screen.getByRole("button"));
    fireEvent.click(screen.getByText("Cerrar sesión"));

    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo cerrar sesión");
  });

  it("closes menu on Escape key", () => {
    render(<UserMenu email="test@test.com" role="user" />);
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByRole("menu")).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("closes menu on outside click", () => {
    render(<UserMenu email="test@test.com" role="user" />);
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByRole("menu")).toBeInTheDocument();

    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });
});
