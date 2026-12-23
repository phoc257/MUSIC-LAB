# MUSIC LAB — 音樂編曲實驗室

結合 AI 曲風辨識、互動樂理小老師、Web Audio 琴鍵與編曲社群的音樂學習平台。

## 技術架構

- **前端**：React 19、Vite 8、Tailwind CSS v4、TypeScript 7、Lucide React、Motion
- **音效引擎**：原生 Web Audio API（`src/utils/audioEngine.ts`）
- **後端 API**：Express 4 + `@google/genai`（`server.ts`，提供 `/api/ai/analyze-track`、`/api/ai/tutor`、`/api/ai/quiz`）
- **CI/CD 部署**：GitHub Actions → GitHub Pages

## 專案目錄結構

```text
MUSIC-LAB-1/
├── .github/
│   └── workflows/
│       └── deploy.yml        # GitHub Pages 自動建置與部署流程
├── src/
│   ├── components/           # 共用元件（AppShell、SafeImage 等）
│   ├── data/                 # 預設範例、課程與社群資料
│   ├── types/                # TypeScript 型別定義
│   ├── utils/                # Web Audio 音效引擎
│   ├── views/                # 首頁、AI 探索、學習、社群、設定頁面
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── .env.example              # 環境變數範本（請勿提交實際 .env）
├── .gitignore                # Git 忽略規則
├── index.html
├── package.json
├── package-lock.json
├── server.ts                 # Express + Gemini AI 後端伺服器
├── tsconfig.json
└── vite.config.ts
```

## 環境需求與本機啟動

### 1. 環境需求

- **Node.js**：`>= 20.19.0`（本機驗證環境：`v26.15.1`；CI 使用 `Node.js 22 LTS`）
- **npm**：`>= 10`（本機驗證環境：`11.21.3`）

> **Windows PowerShell 提醒**：若系統執行原則（ExecutionPolicy）封鎖 `npm.ps1`，請改用 `npm.cmd`（例如 `npm.cmd install`、`npm.cmd run dev`）。

### 2. 安裝套件

```bash
npm install
# 若 PowerShell 阻擋 npm.ps1，請改用：
npm.cmd install
```

### 3. 設定環境變數（使用 AI 功能時需要）

複製 `.env.example` 為 `.env`，並填入您的金鑰：

```bash
cp .env.example .env
```

```env
GEMINI_API_KEY="your_actual_gemini_api_key"
APP_URL="http://localhost:3000"
```

> **安全性提醒**：`.env` 已被 `.gitignore` 忽略，請勿將任何 API 金鑰提交至 Git 儲存庫。

### 4. 啟動開發伺服器

```bash
# 啟動完整全端開發伺服器（Express API + Vite HMR，預設 http://localhost:3000）
npm run dev

# 僅啟動前端開發伺服器（無 AI 後端）
npm run dev:client
```

## 常用 Scripts 說明

| 指令 | 說明 |
| --- | --- |
| `npm run dev` | 使用 `tsx` 啟動 Express + Vite 全端開發伺服器（`http://localhost:3000`） |
| `npm run dev:client` | 僅啟動 Vite 前端開發伺服器 |
| `npm run lint` | 執行 `tsc --noEmit` TypeScript 型別檢查 |
| `npm run build` | 建置靜態前端檔案至 `dist/` |
| `npm run build:server` | 使用 `esbuild` 將 `server.ts` 打包為 `server.js` |
| `npm run build:all` | 依序建置前端與後端 |
| `npm run start` | 以生產模式啟動打包後的 `node server.js` |
| `npm run preview` | 本機預覽 `dist/` 靜態建置結果 |
| `npm run clean` | 跨平台清除 `dist/` 與 `server.js`（支援 Windows / macOS / Linux） |

## GitHub Actions 自動部署（GitHub Pages）

本專案已於 `.github/workflows/deploy.yml` 建立自動化部署流程：

1. **觸發條件**：推送到 `main` 分支，或於 GitHub **Actions** 頁面手動執行 **Run workflow**（`workflow_dispatch`）。
2. **流程步驟**：
   - 檢出程式碼並設定 `Node.js 22`（啟用 npm 快取）
   - 執行 `npm ci` 安裝鎖定版本套件
   - 執行 `npm run lint` 型別檢查
   - 以 `VITE_BASE_PATH=/${{ github.event.repository.name }}/` 執行 `npm run build`
   - 複製 `dist/index.html` 為 `dist/404.html` 作為 SPA 路由備援
   - 上傳 Artifact 並部署至 GitHub Pages
3. **首次啟用設定**：
   - 前往 GitHub Repository 的 **Settings → Pages**
   - 將 **Build and deployment → Source** 改為 **GitHub Actions**
   - 推送變更到 `main` 分支後，即可於 `https://phoc257.github.io/MUSIC-LAB/` 查看上線網站

> **重要提醒（靜態託管與 AI 後端）**：
> GitHub Pages 僅提供靜態網頁託管，前端介面、Web Audio 琴鍵、預設曲目範例、學習進度與深色模式皆可正常運作；但 `/api/ai/analyze-track`、`/api/ai/tutor`、`/api/ai/quiz` 需要 Node.js 後端伺服器與 `GEMINI_API_KEY`。若需於正式環境啟用即時 AI 功能，可將 `server.ts`（執行 `npm run build:all && npm start`）部署至 Render、Railway、Fly.io 或 Google Cloud Run 等支援 Node.js 的平台。

## `.gitignore` 設計重點

為避免將不必要的暫存檔、相依套件與隱私資料上傳至 GitHub，`.gitignore` 已涵蓋：

- **相依套件**：`node_modules/`、`.pnp/`、`.pnp.*`
- **建置產物**：`dist/`、`dist-ssr/`、`build/`、`out/`、`server.js`、`*.tsbuildinfo`
- **環境變數與隱私敏感檔**：`.env`、`.env.*`（保留 `.env.example`）、`*.local`、`*.pem`、`*.key`、`*.crt`、`*.cert`、`*.p12`、`*.pfx`、`*.jks`、`credentials.json`、`service-account*.json`、`secrets/`、`.secrets/`
- **日誌與快取／暫存檔**：`logs/`、`*.log`、`npm-debug.log*`、`.cache/`、`.vite/`、`.eslintcache`、`tmp/`、`temp/`、`*.tmp`、`*.bak`、`*.swp`
- **測試與覆蓋率**：`coverage/`、`.nyc_output/`、`playwright-report/`、`test-results/`
- **本地資料與上傳暫存**：`*.sqlite`、`*.sqlite3`、`*.db`、`uploads/`
- **編輯器與作業系統**：`.vscode/*`（保留 `.vscode/extensions.json`）、`.idea/`、`.DS_Store`、`Thumbs.db`、`Desktop.ini`

## 操作與設定記錄（2026-12-23）

1. **套件相容性修正與 `package.json` 整理**
   - 解決 `esbuild@^0.25.0` 與 `vite@8.4.5` 的 `peerOptional` 版本衝突（`^0.27.0 || ^0.28.0`），將 `esbuild` 升級至 `^0.28.0`。
   - 更新專案名稱為 `music-lab`、版本為 `1.0.0`，並補上專案描述與 `engines.node >= 20.19.0`。
   - 新增 `dev:client`、`build:server`、`build:all` 指令，並將 `start` 調整為 `node server.js`、`clean` 改寫為跨平台 Node.js 腳本。
   - 執行 `npm.cmd install` 成功安裝 180 個套件（0 vulnerabilities），產生 `package-lock.json`。
2. **`vite.config.ts` 調整**
   - 新增動態 `base: process.env.VITE_BASE_PATH || '/'`，相容本機開發（`/`）與 GitHub Pages 子路徑（`/MUSIC-LAB/`）。
   - 將 `__dirname` 替換為 `import.meta.dirname`，消除 Vite 8 native config loader 警告。
3. **GitHub Actions 部署流程**
   - 建立 `.github/workflows/deploy.yml`，整合 `npm ci`、型別檢查、GitHub Pages 子路徑建置、SPA `404.html` 備援與自動部署。
4. **完善 `.gitignore`**
   - 擴充套件、建置輸出、環境變數／金鑰、日誌、快取、測試報告、本地資料庫與 OS／IDE 暫存規則，同時保留 `.env.example`。
5. **驗證結果**
   - `npm.cmd run lint`（`tsc --noEmit`）：通過（exit code `0`）。
   - `npm.cmd run build`（含 `VITE_BASE_PATH=/MUSIC-LAB/` 子路徑測試）：通過，無警告，資源路徑正確輸出為 `/MUSIC-LAB/assets/...`。
   - `npm.cmd run build:server`：通過，輸出 `server.js`（`11.7kb`）。
   - 啟動 `npm.cmd run dev`：成功監聽 `http://127.0.0.1:3000/`，回應 HTTP `200` 且頁面標題包含 `MUSIC LAB`。
