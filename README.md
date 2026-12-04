中国語学習サポーター (chineseLeaningSupporter) は、日本語話者向けに簡単なスキット（寸劇）をステージクリア形式で進めながら中国語を学べる Web アプリです。

## 主な機能

- スキットをステージ単位でクリアしながら進める、ステージクリア型学習
- 単語・フレーズをクリックするとピンインと日本語の意味を表示
- セリフ全文の日本語訳の表示切り替え
- ブラウザ標準の Web Speech API (SpeechSynthesis) を使った中国語の読み上げ（追加ライブラリ不要、対応ブラウザで利用可能）
- 学習コンテンツは `app/data/skits.ts` に定義されており、ステージを追加してコンテンツを充実させていけます
- 単語クイズ（中文→日本語／日本語→中文の4択、統計はブラウザに保存）。単語データは `app/data/words.ts` に定義されています。もとは別リポジトリ cjWordQuiz（Nuxt製）で、2026-12-05 に本アプリへ統合しました（全917件から中国語が空の3件と不適切な語11件を除いた903件を取り込み。ピンイン・意味が未整備の語が多く、少しずつ整備していきます）

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Environment Variables

Set `NEXT_PUBLIC_GTM_CONTAINER_ID` (format: `GTM-XXXXXXX`) to embed Google Tag Manager during build.

```bash
NEXT_PUBLIC_GTM_CONTAINER_ID=GTM-XXXXXXX
```

If this variable is not set, GTM tags are not included.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
