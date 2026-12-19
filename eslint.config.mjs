import checkFile from "eslint-plugin-check-file";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import { defineConfig, globalIgnores } from "eslint/config";

// ── Import boundaries (AGENTS.md → "Architecture") ──
//
// `no-restricted-imports` is replaced, not merged, when several blocks match a
// file, so every block builds its complete option list through `restrict()`.

const SERVER_ONLY = [
  { name: "@/db", message: "UI reads through features/*/queries and writes through actions." },
  { name: "@/env", message: "Environment variables are server-only." },
  { name: "@/lib/auth", message: "Use getCurrentUser() from features/auth/queries." },
];
const DB_INTERNALS = {
  group: ["@/db/*"],
  message: "Database access lives in features/*/queries.ts and actions.ts.",
};
const FEATURES = {
  group: ["@/features/*"],
  message: "Shared code (components/, lib/, db/) must not depend on a feature.",
};
const SERVER_FILES = {
  group: ["@/features/*/queries", "@/features/*/actions"],
  message: "schemas.ts is shared with the client: keep it to zod and other schemas.",
};
const RELATIVE = {
  group: [".", "..", "./*", "../*"],
  message: "Use the @/ alias. Relative imports are only allowed inside src/app.",
};

function restrict({ paths = [], patterns = [], relative = true }) {
  return {
    "no-restricted-imports": [
      "error",
      { paths, patterns: [...(relative ? [RELATIVE] : []), ...patterns] },
    ],
  };
}

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{ts,tsx}"],
    plugins: { "check-file": checkFile },
    rules: {
      "@typescript-eslint/naming-convention": [
        "error",
        {
          selector: "variable",
          modifiers: ["const"],
          format: ["camelCase", "UPPER_CASE", "PascalCase"],
          leadingUnderscore: "allow",
        },
        {
          selector: ["variable", "parameter"],
          format: ["camelCase", "PascalCase"],
          leadingUnderscore: "allow",
        },
        { selector: "function", format: ["camelCase", "PascalCase"] },
        { selector: "typeLike", format: ["PascalCase"] },
      ],
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/consistent-type-definitions": ["error", "interface"],
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { prefer: "type-imports", fixStyle: "separate-type-imports" },
      ],
      "import/consistent-type-specifier-style": ["error", "prefer-top-level"],
      "import/order": [
        "error",
        {
          groups: [["builtin", "external"], "internal", ["parent", "sibling", "index"]],
          pathGroups: [{ pattern: "@/**", group: "internal" }],
          pathGroupsExcludedImportTypes: ["builtin"],
          "newlines-between": "always",
          alphabetize: { order: "asc", caseInsensitive: true },
        },
      ],
      "react/function-component-definition": [
        "error",
        { namedComponents: "function-declaration", unnamedComponents: "arrow-function" },
      ],
      "check-file/filename-naming-convention": ["error", { "**/*.{ts,tsx}": "KEBAB_CASE" }],
      "check-file/folder-naming-convention": ["error", { "src/**/": "NEXT_JS_APP_ROUTER_CASE" }],
    },
  },
  {
    // Default exports are for React components; every .ts module uses named exports.
    files: ["src/**/*.ts"],
    ignores: ["src/app/**/route.ts"],
    rules: { "import/no-default-export": "error" },
  },

  // ── Boundaries ──
  { files: ["src/**/*.{ts,tsx}"], rules: restrict({}) },
  {
    files: ["src/features/*/schemas.ts"],
    rules: restrict({ paths: SERVER_ONLY, patterns: [DB_INTERNALS, SERVER_FILES] }),
  },
  {
    files: ["src/features/*/components/**/*.{ts,tsx}"],
    rules: restrict({ paths: SERVER_ONLY, patterns: [DB_INTERNALS] }),
  },
  {
    // Route folders import their own _components relatively.
    files: ["src/app/**/*.{ts,tsx}"],
    rules: restrict({ relative: false, paths: SERVER_ONLY, patterns: [DB_INTERNALS] }),
  },
  {
    // Route handlers are server endpoints: they may use auth and env, but data
    // access still goes through features.
    files: ["src/app/api/**/*.ts"],
    rules: restrict({ relative: false, paths: [SERVER_ONLY[0]], patterns: [DB_INTERNALS] }),
  },
  {
    files: ["src/components/**/*.{ts,tsx}"],
    rules: restrict({ paths: SERVER_ONLY, patterns: [DB_INTERNALS, FEATURES] }),
  },
  { files: ["src/lib/**/*.ts", "src/db/**/*.ts"], rules: restrict({ patterns: [FEATURES] }) },
  {
    // shadcn-generated; kept as upstream ships it.
    files: ["src/components/ui/**/*.tsx"],
    rules: {
      "react/function-component-definition": "off",
      "import/order": "off",
      "@typescript-eslint/consistent-type-imports": "off",
      "import/consistent-type-specifier-style": "off",
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "drizzle/**",
    // Runtime files an editor extension (GitHub Copilot modernize) writes locally.
    ".github/modernize/**",
  ]),
]);

export default eslintConfig;
