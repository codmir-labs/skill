// Minimal stand-ins for the framework packages SKILL.md's snippets import and the SDK does not provide.
// Shapes follow each package's published types closely enough for the snippets' own use; nothing here models the SDK.
declare module "express" {
  interface Request { method: string; path: string; headers: Record<string, string | string[] | undefined> }
  interface Response { status(code: number): Response; send(body?: unknown): Response; json(body?: unknown): Response }
  type NextFunction = (error?: unknown) => void;
  type Handler = (req: Request, res: Response, next: NextFunction) => unknown;
  type ErrorHandler = (error: any, req: Request, res: Response, next: NextFunction) => unknown;
  interface Application {
    use(...handlers: any[]): Application;
    get(path: string, ...handlers: Handler[]): Application;
    post(path: string, ...handlers: Handler[]): Application;
    listen(port: number, callback?: () => void): unknown;
  }
  function express(): Application;
  namespace express {
    function json(): Handler;
  }
  export default express;
  export type { Request, Response, NextFunction };
}
declare module "react-dom/server" {
  export function renderToPipeableStream(element: unknown, options?: Record<string, unknown>): { pipe(destination: unknown): void; abort(): void };
}
declare module "react-native" {
  import type * as React from "react";
  export const Text: React.ComponentType<{ children?: React.ReactNode; style?: unknown }>;
  export const View: React.ComponentType<{ children?: React.ReactNode; style?: unknown }>;
  export type AppStateStatus = "active" | "background" | "inactive" | "unknown" | "extension";
  export const AppState: { addEventListener(type: "change", listener: (state: AppStateStatus) => void): { remove(): void } };
  export const Platform: { OS: "ios" | "android" | "windows" | "macos" | "web"; Version: number | string };
}
declare module "@react-navigation/native" {
  import type * as React from "react";
  export type NavigationRoute = { key: string; name: string; params?: object; path?: string; state?: NavigationState };
  export type NavigationState = { key: string; index: number; routeNames: string[]; routes: NavigationRoute[]; type: string; stale: false };
  export const NavigationContainer: React.ComponentType<{ children?: React.ReactNode; onStateChange?: (state: NavigationState | undefined) => void }>;
}
declare module "@remix-run/node" {
  export type Params<Key extends string = string> = { readonly [key in Key]: string | undefined };
  export interface AppLoadContext { [key: string]: unknown }
  export type LoaderFunctionArgs = { request: Request; params: Params; context: AppLoadContext };
  export type ActionFunctionArgs = LoaderFunctionArgs;
  export type EntryContext = Record<string, unknown>;
  export function json<Data>(data: Data, init?: number | ResponseInit): Response;
}
declare module "@remix-run/react" {
  export function useRouteError(): unknown;
  export const RemixServer: unknown;
}
