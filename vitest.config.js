/**
 * @file Cấu hình Vitest: môi trường jsdom, coverage V8 xuất lcov cho SonarQube, ngưỡng 100%.
 */
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    include: ["tests/**/*.test.js"],
    restoreMocks: true,
    coverage: {
      provider: "v8",
      include: ["src/**/*.js"],
      reporter: ["text", "lcov", "html"],
      reportsDirectory: "coverage",
      thresholds: { lines: 100, functions: 100, branches: 100, statements: 100 }
    }
  }
});
