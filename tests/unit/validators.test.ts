import { loginSchema, registerSchema, createUserSchema, updateUserSchema, createProductSchema, updateProductSchema } from "@/_lib/utils/validators";

describe("loginSchema", () => {
  it("validates correct login data", () => {
    const result = loginSchema.safeParse({
      email: "test@example.com",
      password: "12345678",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid email", () => {
    const result = loginSchema.safeParse({
      email: "not-an-email",
      password: "12345678",
    });
    expect(result.success).toBe(false);
  });

  it("rejects short password", () => {
    const result = loginSchema.safeParse({
      email: "test@example.com",
      password: "1234",
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty fields", () => {
    const result = loginSchema.safeParse({});
    expect(result.success).toBe(false);
  });
});

describe("registerSchema", () => {
  it("rejects passwords over bcrypt's 72-byte limit, including multibyte characters", () => {
    expect(registerSchema.safeParse({ email: "test@example.com", password: `Aa1${"é".repeat(35)}`, name: "Test" }).success).toBe(false);
    expect(registerSchema.safeParse({ email: "test@example.com", password: `Aa1${"a".repeat(69)}`, name: "Test" }).success).toBe(true);
  });
  it("validates correct registration data", () => {
    const result = registerSchema.safeParse({
      email: "test@example.com",
      password: "Password1",
      name: "Test User",
    });
    expect(result.success).toBe(true);
  });

  it("rejects password without uppercase", () => {
    const result = registerSchema.safeParse({
      email: "test@example.com",
      password: "password1",
      name: "Test",
    });
    expect(result.success).toBe(false);
  });

  it("rejects password without number", () => {
    const result = registerSchema.safeParse({
      email: "test@example.com",
      password: "Password",
      name: "Test",
    });
    expect(result.success).toBe(false);
  });

  it("rejects short name", () => {
    const result = registerSchema.safeParse({
      email: "test@example.com",
      password: "Password1",
      name: "A",
    });
    expect(result.success).toBe(false);
  });
});

describe("createUserSchema", () => {
  it("validates correct user creation data", () => {
    const result = createUserSchema.safeParse({
      email: "user@example.com",
      password: "Password1",
      name: "New User",
      roleId: "550e8400-e29b-41d4-a716-446655440000",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid roleId", () => {
    const result = createUserSchema.safeParse({
      email: "user@example.com",
      password: "Password1",
      name: "New User",
      roleId: "not-a-uuid",
    });
    expect(result.success).toBe(false);
  });
});

describe("updateUserSchema", () => {
  it("validates partial update", () => {
    const result = updateUserSchema.safeParse({
      name: "Updated Name",
    });
    expect(result.success).toBe(true);
  });

  it("validates empty update (all optional)", () => {
    const result = updateUserSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it("rejects invalid email in update", () => {
    const result = updateUserSchema.safeParse({
      email: "not-valid",
    });
    expect(result.success).toBe(false);
  });
});

describe("createProductSchema", () => {
  it("validates correct product data", () => {
    const result = createProductSchema.safeParse({
      name: "Test Product",
      price: 99.99,
    });
    expect(result.success).toBe(true);
  });

  it("validates full product data", () => {
    const result = createProductSchema.safeParse({
      name: "Full Product",
      description: "A test product",
      price: 199.50,
      stock: 25,
      imageUrl: "https://example.com/image.jpg",
      active: true,
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing name", () => {
    const result = createProductSchema.safeParse({
      price: 10,
    });
    expect(result.success).toBe(false);
  });

  it("rejects negative price", () => {
    const result = createProductSchema.safeParse({
      name: "Bad Price",
      price: -5,
    });
    expect(result.success).toBe(false);
  });

  it("rejects negative stock", () => {
    const result = createProductSchema.safeParse({
      name: "Bad Stock",
      price: 10,
      stock: -1,
    });
    expect(result.success).toBe(false);
  });

  it("rejects short name", () => {
    const result = createProductSchema.safeParse({
      name: "A",
      price: 10,
    });
    expect(result.success).toBe(false);
  });
});

describe("updateProductSchema", () => {
  it("validates partial update", () => {
    const result = updateProductSchema.safeParse({
      price: 150,
    });
    expect(result.success).toBe(true);
  });

  it("validates empty update (all optional)", () => {
    const result = updateProductSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it("rejects invalid price in update", () => {
    const result = updateProductSchema.safeParse({
      price: -10,
    });
    expect(result.success).toBe(false);
  });
});
