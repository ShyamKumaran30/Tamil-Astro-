import path from "node:path";
import { createJiti } from "jiti";

const jiti = createJiti(import.meta.url, {
  alias: {
    "@": path.resolve(process.cwd(), "src"),
  },
});

await jiti.import("../tests/calculations.test.ts");
await jiti.import("../tests/porutham.test.ts");
