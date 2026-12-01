# parallax-sample

[img-auto-parallax](https://github.com/antfu/img-auto-parallax) を使ったサンプルです。
写真の深度をブラウザ上 (WebGPU) で推定し、ポインタや端末の傾きに合わせて写真を立体的に動かします。

## 起動

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/ に出力
npm run preview
```

> WebGPU が必要です。`https://` か `localhost` で開いてください。非対応の環境では通常の画像として表示されます。

## Vercel へのデプロイ

`vercel.json` で Vite のビルド設定 (`npm run build` → `dist/`) を指定しているので、リポジトリをインポートするだけでデプロイできます。
Production は `main` ブランチからデプロイされます。

## サンプルの内容

| セクション | 内容 |
| --- | --- |
| 1. 基本 | `src-depth` で事前計算した深度マップを指定（モデル読み込みなし）。`defocus` / `idle="sway"` / `trigger="page-hover"` の例 |
| 2. ブラウザ上で深度を推定 | `src-depth` なしで同梱モデル（`depth-anything` / `fastdepth`）を端末上で実行。進捗と `data-state` を表示 |
| 3. プレイグラウンド | `strength` / `focus-depth` / `defocus` / `trigger` / `view` / `layer` などをフォームから変更 |
| 4. ロック画面風エフェクト | `layer="background"` と `layer="foreground"` の間に時計を挟む |

## ポイント

- `src/main.ts` — `configure()` でモデル・深度マップのキャッシュを有効化し、`defineImgAutoParallax()` で要素を登録
- `vite.config.ts` — `optimizeDeps.exclude` に `img-auto-parallax` と `onnxruntime-web` を指定（モデルと wasm を解決するため）
- `public/images/*.depth.png` — 事前計算済みの深度マップ。自分の画像で作る場合は次のコマンドで生成できます

```sh
npx img-auto-parallax-build precompute "public/images/*.jpg"
```

## クレジット

写真は Unsplash のものです。詳細は [`public/images/CREDITS.md`](public/images/CREDITS.md) を参照してください。
