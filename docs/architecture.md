# アーキテクチャ

## ディレクトリ構成

```
todo-app/
├── src/
│   ├── app/
│   │   ├── api/todos/         # Route Handlers
│   │   │   ├── route.ts       # GET, POST
│   │   │   └── [id]/route.ts  # PATCH, DELETE
│   │   ├── components/
│   │   │   └── TodoApp.tsx    # メインUIコンポーネント
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── lib/
│   │   ├── db.ts              # DB初期化・接続
│   │   ├── errors.ts          # カスタムエラー
│   │   ├── api-handler.ts     # Route Handlerラッパー
│   │   └── types.ts           # 共有型定義
│   └── __tests__/             # テスト
├── scripts/
│   └── seed.ts                # シードデータ投入
├── docs/
│   ├── openapi.yaml           # API仕様
│   └── review-summary.md      # レビュー統合レポート
└── todo.db                    # SQLiteデータベース
```

## DBスキーマ

| カラム | 型 | 備考 |
|--------|-----|------|
| id | INTEGER | PRIMARY KEY AUTOINCREMENT |
| title | TEXT | NOT NULL |
| completed | INTEGER | DEFAULT 0 (0=未完了, 1=完了) |
| created_at | TEXT | DEFAULT datetime('now') |
