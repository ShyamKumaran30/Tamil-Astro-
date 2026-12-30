export interface WorkersAiBinding {
  run: (model: string, input: unknown) => Promise<Record<string, unknown>>;
}

interface CloudflareContextShape {
  env?: Record<string, unknown>;
}

const CF_CONTEXT_SYMBOL = Symbol.for("__cloudflare-context__");

function readCloudflareEnv(): Record<string, unknown> | null {
  try {
    const g = globalThis as Record<PropertyKey, unknown>;
    const ctx = g[CF_CONTEXT_SYMBOL] as CloudflareContextShape | undefined;
    if (ctx && typeof ctx === "object" && ctx.env && typeof ctx.env === "object") {
      return ctx.env;
    }
  } catch {
    // Ignore when not running on Cloudflare Workers
  }
  return null;
}

/**
 * Reads a server-only secret or environment variable on BOTH:
 * 1. Cloudflare Workers (`@opennextjs/cloudflare` attaches `env` to globalThis[Symbol.for("__cloudflare-context__")])
 * 2. Local Node.js / standalone Next.js (`process.env`)
 */
export function getServerEnv(key: string): string | undefined {
  const cfEnv = readCloudflareEnv();
  if (cfEnv) {
    const val = cfEnv[key];
    if (typeof val === "string" && val.trim().length > 0) {
      return val.trim();
    }
  }

  const nodeVal =
    typeof process !== "undefined" && process.env ? process.env[key] : undefined;
  if (typeof nodeVal === "string" && nodeVal.trim().length > 0) {
    return nodeVal.trim();
  }

  return undefined;
}

/**
 * Reads the Cloudflare Workers AI binding (`env.AI`) without a runtime dynamic
 * import of `@opennextjs/cloudflare` (which cannot resolve on Workers without node_modules).
 */
export function getCloudflareAiBinding(): WorkersAiBinding | null {
  const cfEnv = readCloudflareEnv();
  const binding = cfEnv?.AI as Partial<WorkersAiBinding> | undefined;
  if (binding && typeof binding.run === "function") {
    return binding as WorkersAiBinding;
  }
  return null;
}
