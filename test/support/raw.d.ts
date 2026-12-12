// Vite's `?raw` imports, a file's text as a string (vite/client's typing,
// which the tests don't load).
declare module "*?raw" {
  const text: string;
  export default text;
}

// Vite's eager `import.meta.glob`, each matched module's default export by
// path.
interface ImportMeta {
  glob<T>(pattern: string, options: { eager: true; import: "default" }): Record<string, T>;
}
