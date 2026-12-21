/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ENABLE_LOCAL_TTS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
