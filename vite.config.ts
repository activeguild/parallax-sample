import { defineConfig } from 'vite'

export default defineConfig({
  // モデル (.onnx) と ONNX Runtime の wasm を解決できるよう、事前バンドルから除外する
  optimizeDeps: {
    exclude: ['img-auto-parallax', 'onnxruntime-web'],
  },
})
