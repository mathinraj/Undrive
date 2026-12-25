// Lets `node --test` resolve the app's `@/` imports to TypeScript files in src/, and extensionless
// relative imports to their .ts/.tsx/.js files on both Node 22.13 (module.register) and Node 22.15+ (registerHooks).
import { existsSync } from 'node:fs';
import * as moduleApi from 'node:module';
import { fileURLToPath } from 'node:url';

const src = new URL('../src/', import.meta.url);

function withSuffix(base, suffixes) {
  return suffixes.map((s) => base + s).find((url) => existsSync(fileURLToPath(url)));
}

if (typeof moduleApi.registerHooks === 'function') {
  moduleApi.registerHooks({
    resolve(specifier, context, nextResolve) {
      if (specifier.startsWith('@/')) {
        const found = withSuffix(new URL(specifier.slice(2), src).href, ['.ts', '.tsx', '/index.ts']);
        if (found) return nextResolve(found, context);
      }
      if (specifier.startsWith('.') && !/\.[cm]?[jt]sx?$/.test(specifier) && context.parentURL) {
        const found = withSuffix(new URL(specifier, context.parentURL).href, ['.ts', '.tsx', '.js']);
        if (found) return nextResolve(found, context);
      }
      return nextResolve(specifier, context);
    },
  });
} else {
  moduleApi.register('./test-aliases-loader.mjs', import.meta.url);
}
