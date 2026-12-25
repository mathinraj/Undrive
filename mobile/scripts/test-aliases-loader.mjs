// Async loader hook for Node < 22.15 (where module.registerHooks is unavailable).
// Resolves `@/*` imports to TypeScript files in src/, and extensionless relative imports.
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const src = new URL('../src/', import.meta.url);

function withSuffix(base, suffixes) {
  return suffixes.map((s) => base + s).find((url) => existsSync(fileURLToPath(url)));
}

export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith('@/')) {
    const found = withSuffix(new URL(specifier.slice(2), src).href, ['.ts', '.tsx', '/index.ts']);
    if (found) return nextResolve(found, context);
  }
  if (specifier.startsWith('.') && !/\.[cm]?[jt]sx?$/.test(specifier) && context.parentURL) {
    const found = withSuffix(new URL(specifier, context.parentURL).href, ['.ts', '.tsx', '.js']);
    if (found) return nextResolve(found, context);
  }
  return nextResolve(specifier, context);
}
