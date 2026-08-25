import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Static design explorations are reference artifacts, not shipped source.
    "public/design/**",
  ]),
  {
    files: [
      "src/app/admin/(panel)/events/page.tsx",
      "src/app/admin/(panel)/venues/page.tsx",
      "src/app/checkout/success/page.tsx",
      "src/components/profile/PerfilDados.tsx",
    ],
    rules: {
      // These legacy effects intentionally synchronize paginated/form state.
      "react-hooks/set-state-in-effect": "off",
    },
  },
  {
    files: ["src/components/features/tickets/LiveTicketQr.tsx"],
    rules: {
      // Countdown rendering is driven by the component's timer state.
      "react-hooks/purity": "off",
    },
  },
]);

export default eslintConfig;
