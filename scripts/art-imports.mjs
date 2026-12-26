// The files of web/src/rooms/art/ import each other as the web build does, without ".ts", and Node alone doesn't find
// them. Import this first, then the art with `await import()`: a plain import would be resolved before the hook is there.
import { registerHooks } from "node:module";

registerHooks({
  resolve: (specifier, context, next) =>
    next(/^\.\.?\/[^.]+$/.test(specifier) ? `${specifier}.ts` : specifier, context),
});
