/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_API_JSON_SERVER_URL?: string;
  readonly VITE_API_DOTNET_URL?: string;
  readonly VITE_API_PROVIDER?: "json-server" | "dotnet";
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
