# Project Brief: Smart Vocabulary Learning App

## Overview

A web application for learning English vocabulary with dictionary support, spaced repetition testing, and tracking features to enhance retention and mastery.

## Core Goals

- Allow users to add and save English vocabulary words.
- Provide pronunciation, part of speech, collocations, and example sentences for each word (via OpenRouter API).
- Implement a spaced repetition system (SRS) for effective random testing.
- Track user progress and statistics.
- Include settings to customize learning preferences.

## Key Features

- **Add New Word**: Auto-fetch details using AI (OpenRouter) via Next.js API Routes.
- **Today's Words**: Daily review list.
- **Random Test**: SRS-based testing system.
- **Vocabulary Library**: Search and manage saved words.
- **Stats**: Visual learning progress.
- **Settings**: Customize SRS and UI.

## Tech Stack

- **Frontend**: Next.js (App Router), Tailwind CSS.
- **Database**: IndexedDB (for local persistence).
- **AI Integration**: OpenRouter API via Next.js API Routes (Server-side).
