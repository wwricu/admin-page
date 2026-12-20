/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_SHARE_ORIGIN?: string
}

interface ImportMeta {
    readonly env: ImportMetaEnv
}
