# Smart Vocabulary Learning App

## Project Overview

Smart Vocabulary Learning App 是一款專為英語學習者設計的現代化 Web 應用程式。它結合了 AI 技術與間隔重複系統 (SRS)，幫助使用者高效地新增、學習並長期記住英語單字。透過自動化的單字資訊獲取與科學的複習排程，讓單字學習變得輕鬆且有系統。

## Motivation

學習英語單字時，學習者常面臨兩大挑戰：一是手動查詢單字詳細資訊（如詞性、例句、搭配詞）既費時又費力；二是缺乏科學的複習機制，導致「背了就忘」。本專案旨在透過 AI 自動化處理資訊獲取，並利用 SRS 演算法優化複習時間點，解決學習者的痛點，提升記憶留存率。

## Features

- **AI 自動獲取資訊**：整合 OpenRouter API (GPT-4o-mini)，一鍵獲取發音、詞性、定義、搭配詞及例句。
- **間隔重複系統 (SRS)**：基於科學演算法自動排程複習時間（1, 3, 7, 14 天間隔）。
- **互動式測驗**：隨機生成測驗題目，提供即時回饋與語音發音支援。
- **個人化單字庫**：支援搜尋、篩選與排序，輕鬆管理所有學習過的單字。
- **學習統計圖表**：視覺化呈現學習趨勢與單字熟悉度分佈。
- **本地資料儲存**：使用 IndexedDB 確保資料儲存在使用者瀏覽器中，兼顧效能與隱私。
- **自定義設定**：可調整 SRS 間隔、測驗偏好及介面主題。

## Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, Tailwind CSS 4.0
- **Icons**: Lucide React
- **Charts**: Recharts
- **Database**: IndexedDB (via `idb` library)
- **AI Integration**: OpenRouter API (Server-side Route Handlers)

## Spaced Repetition Logic

本應用程式採用經典的間隔重複邏輯：

- **新單字**：加入後立即進入今日學習清單。
- **複習排程**：
  - 第 1 次測試通過：1 天後複習
  - 第 2 次測試通過：3 天後複習
  - 第 3 次測試通過：7 天後複習
  - 第 4 次及以上測試通過：14 天後複習
- **邏輯核心**：只有在測驗中回答正確，單字才會進入下一個間隔階段；若回答錯誤，單字將保留在當前階段或重新排程，確保徹底掌握。

## Future Improvements

- **PWA 支援**：提供離線使用能力與類似原生 App 的行動端體驗。
- **雲端同步**：整合 Supabase 或 Firebase，實現跨裝置資料同步。
- **AI 個人化例句**：根據使用者的學習程度，生成更貼近生活場景的個人化例句。
- **語音辨識練習**：加入口說練習功能，利用 AI 評估發音準確度。
