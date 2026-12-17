---
title: Snapshot Dedup Store
summary: A content-addressable storage engine in C++17 that deduplicates incremental backups at the block level with Rabin content-defined chunking and SHA-256 addressing.
order: 6
repo: snapshot-dedup-store
stack: [C++17, OpenSSL, POSIX, CMake]
categories: [systems]
highlights:
  - { value: '7.23x', label: 'space savings over 10 snapshots' }
  - { value: '414 MiB/s', label: 'warm ingest throughput' }
  - { value: '15 / 1297', label: 'chunks rewritten after an edit' }
---

## The problem

Backup systems such as restic, Borg and Rubrik keep many snapshots of slowly changing data without storing it many times. This is a simplified version of how they do it.

## How it works

```
file -> RabinChunker -> SHA-256 -> BlockStore (write only if the digest is new)
                                        |
                       ordered digests  v
                                 SnapshotManager -> snapshots/<id>.manifest
```

- **Content-defined chunking.** A Rabin fingerprint over a 64-byte sliding window, updated in O(1) per byte with two lookup tables. A boundary is cut when the fingerprint's low bits are zero, within configurable minimum and maximum sizes.
- **Content addressing.** Each chunk is stored under its SHA-256 digest in a block directory sharded 256 ways. A chunk is written only if its digest is new.
- **Snapshots** are manifests: the ordered list of digests that rebuild the file.
- **Restore** re-hashes every block on the way out, so silent corruption is detected.
- **Garbage collection** is mark-and-sweep over all manifests.

## Key decisions

- **Why content-defined chunks.** With fixed-size blocks, inserting one byte shifts every block after it and nothing deduplicates. Rabin boundaries depend only on local content, so an edit changes only the one or two chunks around it.
- **Crash safety by ordering.** Blocks are written to a temp file and renamed into place, and all blocks are written before the manifest. A crash mid-backup can leave only unreferenced blocks, which `gc` reclaims. A manifest never points at a missing block.
- **Streaming.** Files are read in 1 MiB buffers, so file size is not limited by RAM.

## Results

Apple M5, release build, incompressible pseudo-random data:

| Scenario | Result |
|---|---|
| 100 MiB into an empty store | 273 MiB/s |
| Re-backup of an unchanged 100 MiB file | 414 MiB/s |
| Two snapshots with ~70% overlap | 1.47x (theoretical best is about 1.54x) |
| 10 snapshots, ~2% change each | 7.23x |
| 8-byte insertion + 1 MB rewrite in 100 MiB | 15 of 1,297 chunks new |
