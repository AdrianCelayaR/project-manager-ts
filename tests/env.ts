// Set environment variables before tests load
process.env.JWT_SECRET = "test-secret-for-jest-minimum-32-characters!!";
process.env.JWT_EXPIRATION = "1h";
process.env.DATABASE_URL = "postgresql://test:test@localhost:5432/test_db";
