import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import Modal from "@/_components/ui/Modal";

describe("Modal", () => {
  it("renders title and children when open", () => {
    render(
      <Modal open={true} onClose={() => {}} title="Test Modal">
        <p>Modal content</p>
      </Modal>
    );
    expect(screen.getByText("Test Modal")).toBeInTheDocument();
    expect(screen.getByText("Modal content")).toBeInTheDocument();
  });

  it("calls onClose when close button is clicked", () => {
    const onClose = jest.fn();
    render(
      <Modal open={true} onClose={onClose} title="Test">
        content
      </Modal>
    );
    fireEvent.click(screen.getByText("Close"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not render content when not open", () => {
    render(
      <Modal open={false} onClose={() => {}} title="Test">
        hidden content
      </Modal>
    );
    expect(screen.queryByText("hidden content")).not.toBeInTheDocument();
  });
});
