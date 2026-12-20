import js from "@eslint/js";
import next from "eslint-config-next";
import prettier from "eslint-config-prettier";
import parser from "@typescript-eslint/parser";
import tseslint from "@typescript-eslint/eslint-plugin";

export default [
  js.configs.recommended,
  {
    ignores: [
      "node_modules/",
      "dist/",
      ".next/",
      ".next/**/*",
      "public/",
      "**/*.js",
      "**/*.mjs",
      "**/*.cjs",
    ],
    files: ["**/*.{ts,tsx,js,jsx}"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      parser,
      globals: {
        process: "readonly",
        console: "readonly",
        React: "readonly",
        setInterval: "readonly",
        clearInterval: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly",
        window: "readonly",
        document: "readonly",
        URL: "readonly",
        MouseEvent: "readonly",
        Element: "readonly",
        HTMLAnchorElement: "readonly",
        describe: "readonly",
        it: "readonly",
        expect: "readonly",
        test: "readonly",
        beforeEach: "readonly",
        afterEach: "readonly",
        beforeAll: "readonly",
        afterAll: "readonly",
        jest: "readonly",
        global: "readonly",
        fetch: "readonly",
        FormData: "readonly",
        HTMLInputElement: "readonly",
        HTMLElement: "readonly",
      },
    },
    plugins: {
      js,
      "@typescript-eslint": tseslint,
    },
    rules: {
      ...next.rules,
      ...prettier.rules,
      // Optionally enable the rule:
      "@typescript-eslint/no-unused-vars": "warn",
    },
  },
];
