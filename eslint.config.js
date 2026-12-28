import { defineConfig } from "eslint/config";
import prettier from "eslint-config-prettier";
import tseslint from "typescript-eslint";

export default defineConfig(
  {
    ignores: ["dist/**", "coverage/**", "js/**", "docs/**", "node_modules/**", "eslint.config.js"],
  },
  tseslint.configs.strictTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "AssignmentExpression[left.property.name='innerHTML']",
          message: "Не присвоюйте innerHTML: створюйте елементи або використовуйте textContent.",
        },
        {
          selector: "AssignmentExpression[left.property.name='outerHTML']",
          message: "Не присвоюйте outerHTML: створюйте елементи або використовуйте textContent.",
        },
        {
          selector: "CallExpression[callee.property.name='insertAdjacentHTML']",
          message: "Не викликайте insertAdjacentHTML: створюйте елементи.",
        },
        {
          selector: "CallExpression[callee.object.name='document'][callee.property.name='write']",
          message: "Не викликайте document.write.",
        },
        {
          selector: "CallExpression[callee.object.name='document'][callee.property.name='writeln']",
          message: "Не викликайте document.writeln.",
        },
      ],
    },
  },
  {
    // Тести збирають розмітку через innerHTML у jsdom; у робочому коді це заборонено.
    files: ["tests/**"],
    rules: {
      "no-restricted-syntax": "off",
    },
  },
  prettier,
);
