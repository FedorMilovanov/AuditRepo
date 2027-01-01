import { pathToFileURL } from 'node:url';
export async function resolve(specifier, context, nextResolve) {
  if (specifier === 'playwright' && process.env.ARENA_PLAYWRIGHT_ADAPTER) {
    return { url: pathToFileURL(process.env.ARENA_PLAYWRIGHT_ADAPTER).href, shortCircuit: true };
  }
  return nextResolve(specifier, context);
}
