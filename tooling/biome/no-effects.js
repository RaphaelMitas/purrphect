import { ast, defineRule, registerDiagnostic } from "@biomejs/runtime/plugin";

const effects = new Set(["useEffect", "useLayoutEffect", "useInsertionEffect"]);

const message = (name) => `${name} is not allowed in this app.
Read outside state with useSyncExternalStore, react to a user action in its handler, start and stop per screen with useFocusEffect, reset with a key, and set up app-wide listeners at module level.`;

export default defineRule({
  query: ast("JS_MODULE", "JS_SCRIPT"),
  run(root) {
    const pending = [root];
    while (pending.length > 0) {
      const element = pending.pop();
      if (typeof element.childrenWithTokens === "function") {
        pending.push(...element.childrenWithTokens());
        continue;
      }
      const name = element.text.trim().replace(/^["']|["']$/g, "");
      if (effects.has(name)) registerDiagnostic(element.parent, "error", message(name));
    }
  },
});
