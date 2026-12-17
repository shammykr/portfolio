---
title: URL to EPUB
summary: Paste a link to any web article and get a clean, reader-ready EPUB for Kindle, Apple Books or Kobo, with ads and clutter removed.
order: 8
repo: url-to-epub
demo: https://url-to-epub.vercel.app/
stack: [Next.js, TypeScript, Vercel Blob, Upstash Redis, linkedom, Readability]
categories: [web]
highlights:
  - { value: 'Live', label: 'deployed on Vercel' }
  - { value: '0', label: 'disk writes per conversion' }
  - { value: '5/min', label: 'per-IP rate limit' }
---

## The problem

"Send to Kindle" tools struggle with modern sites. Many get blocked by bot protection, and the ones built on heavy DOM libraries break on serverless runtimes.

## How it works

1. **Extraction** with `@mozilla/readability`, the engine behind Firefox Reader View, isolates the article from ads, popups and sidebars.
2. **Fetching** uses browser-like headers, which gets past the 429 and 401 responses that sites such as Wikipedia and Reuters return to plain server requests.
3. **Generation** happens entirely in memory with `epub-gen-memory`, then the file is uploaded to Vercel Blob for download.

## Key decisions

- **linkedom instead of jsdom.** jsdom is heavy and caused CommonJS/ESM conflicts on Vercel's Node runtime. linkedom is small and stable there.
- **Deterministic caching.** Each URL is hashed with SHA-256 into a Blob key, so converting the same article twice returns the cached file instantly.
- **Abuse protection.** Upstash Redis middleware rate-limits each IP to 5 requests per minute.
- **History without accounts.** The last 10 conversions are kept in the browser's `localStorage`.
