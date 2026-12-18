/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_RESEARCH_ACCESS_CODE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
