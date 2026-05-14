/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_OPENAI_API_KEY?: string;
  readonly VITE_OPENAI_MODEL?: string;
  readonly VITE_MAX_OUTPUT_TOKENS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
