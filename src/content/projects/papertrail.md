---
title: PaperTrail, RAG over Research Papers
summary: Upload research papers, ask questions, and get answers grounded in the text with page-level citations, plus an evaluation harness that scores retrieval and groundedness.
order: 4
repo: papertrail
stack: [Python, FastAPI, PostgreSQL, pgvector, Gemini, Docker, Cloud Run]
categories: [ml]
highlights:
  - { value: '3', label: 'eval metrics: hit@k, recall, groundedness' }
  - { value: 'p.N', label: 'page-level citations' }
  - { value: 'HNSW', label: 'vector index, cosine' }
---

## The problem

Most RAG demos stop at "it answered". The hard questions are whether the right passage was retrieved, whether the answer stays inside it, and how you would know if either got worse. PaperTrail is a small RAG system built around being able to answer those questions.

## How it works

```
PDF upload -> per-page text -> overlapping chunks (~1800 chars)
           -> gemini-embedding-001 (768-dim, normalized) -> pgvector (HNSW, cosine)

Question   -> query embedding -> top-k similarity search
           -> Gemini answers ONLY from the retrieved passages
           -> answer + [filename, p.N] citations + expandable sources
```

It is a FastAPI service with upload, ask, list and delete endpoints, runs with Docker Compose locally, and is ready for Cloud Run with Vertex AI.

## Key decisions

- **Re-normalizing truncated embeddings.** Gemini's embeddings are 3,072 dimensions. Truncating them to 768 saves space, but the truncated vectors are no longer unit length, which silently breaks cosine similarity. They are re-normalized before storage.
- **Page-aware chunking** with a 300-character overlap that prefers sentence boundaries, so every citation points at a real page number.
- **HNSW over IVFFlat**: better recall at this corpus size, and no training step.
- **Refusal is correct behavior.** The system prompt forbids answering beyond the retrieved context, and out-of-corpus questions should be refused.

## Evaluation

`python -m eval.evaluate` runs a Q&A test set and reports:

- **Retrieval hit@k**: did the right document come back?
- **Keyword recall**: does the answer contain the expected terms?
- **Groundedness (1 to 5)**: an LLM judge checks that every claim is supported by the retrieved passages.

The evaluation is what makes the system changeable: a new chunking strategy or prompt can be compared with numbers instead of impressions.
