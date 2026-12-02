// Vite's `?raw` imports, a file's text as a string (vite/client's typing,
// which the tests don't load).
declare module "*?raw" {
  const text: string;
  export default text;
}
