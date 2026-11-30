// For SERVER components (src/shadcn/ui/server): they compile through the HBX JSX runtime into Handlebars, and a prop may be an HBX value
// (`$pointer("class")`) that only exists when the template renders. So nothing here may join, merge or inspect a caller's class name:
// `clsx` and `tailwind-merge` would stringify the HBX value and throw. Only a template literal is understood.

/** Joins static class strings (never a caller's className). Falsy parts are dropped. */
export const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(" ");

/** Appends the caller's className, which may be an HBX value, to the component's own static classes. No conflict resolution: a caller's
 * utility wins only if it is more specific or the component's utilities are written `[:where(&)]:...`. */
export const withClass = (base: string, extra: unknown) => (extra ? `${base} ${extra}` : base);
