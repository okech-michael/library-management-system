if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = "test-only-jwt-secret-do-not-use-in-production";
}
