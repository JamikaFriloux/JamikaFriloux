import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  ...nextVitals,
  ...nextTs,
  { ignores: [".next/**", "node_modules/**", "playwright-report/**", "test-results/**", "next-env.d.ts"] },
  {
    rules: {
      // Brand strings come from src/config/brand.ts; hex colors from src/styles/tokens.css.
      "no-restricted-syntax": [
        "error",
        {
          selector: "Literal[value=/#[0-9a-fA-F]{6}\\b/]",
          message: "Use design tokens (src/styles/tokens.css) instead of hard-coded hex colors.",
        },
      ],
    },
  },
];

export default config;
