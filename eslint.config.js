/**
 * @file Cấu hình ESLint (flat config): quy tắc JS chuẩn + SonarJS (giống SonarQube) + bắt buộc JSDoc.
 */
import js from "@eslint/js";
import globals from "globals";
import sonarjs from "eslint-plugin-sonarjs";
import jsdoc from "eslint-plugin-jsdoc";

export default [
  { ignores: ["node_modules/**", "coverage/**", "dist/**", "certificated/**", "assets/**", "**/*.html"] },
  js.configs.recommended,
  sonarjs.configs.recommended,
  jsdoc.configs["flat/recommended"],
  {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: "module",
      globals: { ...globals.browser }
    },
    rules: {
      "no-console": "error",
      "no-eval": "error",
      "no-implied-eval": "error",
      "no-new-func": "error",
      "no-var": "error",
      "prefer-const": "error",
      eqeqeq: ["error", "always"],
      "no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "jsdoc/require-jsdoc": ["error", {
        publicOnly: false,
        require: { FunctionDeclaration: true, ClassDeclaration: true, MethodDefinition: true, ArrowFunctionExpression: false }
      }],
      "jsdoc/require-description": "error",
      "jsdoc/tag-lines": "off",
      "jsdoc/no-defaults": "off",
      "jsdoc/no-undefined-types": "off",
      "jsdoc/require-returns": ["error", { checkGetters: false }]
    }
  },
  {
    files: ["tests/**/*.js", "vitest.config.js", "eslint.config.js", "scripts/**/*.js"],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
    rules: {
      "jsdoc/require-jsdoc": "off",
      "sonarjs/no-nested-functions": "off",
      "sonarjs/no-clear-text-protocols": "off",
      "sonarjs/publicly-writable-directories": "off"
    }
  },
  {
    files: ["scripts/**/*.js"],
    rules: { "no-console": "off" }
  }
];
