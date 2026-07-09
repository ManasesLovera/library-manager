process.env.DATABASE_URL = "file:./test.db";
process.env.JWT_SECRET = "test-secret";
process.env.JWT_EXPIRES_IN = "1h";
process.env.LOAN_PERIOD_DAYS = "14";
process.env.PORT = "0";
process.env.NODE_ENV = "test";

export {};
