# 英雄星座冒險

國小 3～6 年級的星座與希臘神話闖關遊戲，部署在 Cloudflare Workers，學習紀錄存在 Cloudflare D1。

- 網站：https://heroes-of-the-zodiac.ydlo-school.workers.dev
- 老師後台：網站導覽列的「老師後台」（或 https://heroes-of-the-zodiac.ydlo-school.workers.dev/#teacher）

## 功能

- 老師可以投影班級 QR Code，學生掃描後自動帶入班級代碼
- 學生用「班級代碼＋暱稱＋4 位數密碼」加入，進度自動存到雲端，換電腦可以接著玩
- 每位學生有一個學習報告分享連結
- 遊戲內的「老師後台」分頁：建立班級、查看全班紀錄、匯出 CSV、刪除紀錄
- 不加入班級也能玩，進度只存在自己的瀏覽器

## 檔案在哪裡

| 想改什麼 | 檔案 |
| --- | --- |
| 故事、題目、星座資料 | `public/catalog.js`、`public/voyage-data.js`、`public/puzzles.js` |
| 遊戲流程 | `public/game.js`、`public/systems.js` |
| 外觀、圖片 | `public/style.css`、`public/*.webp` |
| 班級登入與雲端同步 | `public/cloud.js` |
| 老師後台 | `public/teacher.js` |
| 分享報告 | `public/report.html`、`public/report.js` |
| 後端 API | `src/worker.js` |
| 資料庫結構 | `migrations/` |

## 修改後重新上架

```bash
npm install          # 第一次才需要
npm run dev          # 在 http://localhost:8787 預覽
npm run deploy       # 上架到 Cloudflare

git add -A
git commit -m "說明你改了什麼"
git push
```

本機預覽要用老師後台時，先建立 `.dev.vars` 檔，內容是 `TEACHER_PASSWORD=自訂密碼`。

## 設定或更換老師密碼

```bash
npx wrangler secret put TEACHER_PASSWORD
```

請用至少 8 個英文或數字。密碼只存在 Cloudflare，不要寫進程式碼（這個儲存庫是公開的）。

## 個資提醒

請學生使用暱稱或座號，不要輸入真實姓名。拿到分享連結的人都能看到該份報告。
