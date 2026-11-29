// Names the snippets use and never define: the reader's own code.
declare function getUser(request: Request): Promise<{ id: string }>;
declare function fetchUserProfile(): Promise<unknown>;
declare const YourApp: import("react").ComponentType;
// React Native's global, and Vite's `import.meta.env`.
declare const __DEV__: boolean;
interface ImportMeta { readonly env: Record<string, string | undefined> }
// A snippet that continues the file of the one before it, where `Codmir` is already imported.
declare const Codmir: typeof import("@codmir/sdk/react-native");
