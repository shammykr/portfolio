---
title: WebRTC Streaming Relay
summary: A real-time media relay in Go. Publishers push audio and video over WHIP, viewers pull over WHEP, and relays chain over QUIC so an edge can re-serve an origin's stream.
order: 5
repo: streaming-relay
stack: [Go, Pion WebRTC, quic-go, Prometheus, Docker]
categories: [distributed]
highlights:
  - { value: '400', label: 'concurrent viewers, 0% loss' }
  - { value: '6.8 ms', label: 'mean end-to-end latency at 400' }
  - { value: '~330', label: 'Mbit/s SRTP egress' }
---

## The problem

Live video at scale is a fan-out problem with tight latency budgets: one publisher, many viewers, all on different networks. I wanted to build the core of it with the current standards (WHIP and WHEP) and find where it breaks.

## Architecture

```
Publisher --WHIP--> origin relay --WHEP--> viewers
                         |
                         | QUIC stream, TLS 1.3
                         v
                     edge relay  --WHEP--> viewers
```

- **Inside a relay**, each stream has one publisher and a set of sources (the audio track and each video simulcast layer). Every RTP packet goes to every sink.
- **Viewer sinks** send audio as-is and one video layer at a time, rewriting sequence numbers and timestamps so a layer switch looks continuous. Each viewer has its own bounded egress queue and writer goroutine, so SRTP encryption runs in parallel across viewers.
- **QUIC tunnel sinks** serialize packets into length-prefixed frames. If a downstream relay falls behind, frames are dropped instead of stalling the publisher. Each frame carries the publisher's capture time, so latency stays measurable across hops.
- **Adaptive bitrate.** An EWMA of RTCP packet loss drives simulcast layer choice: down a layer above 10% loss, up after 5 seconds below 2%, at most one switch every 2 seconds.

## Results

A load generator publishes one stream and connects N viewers (800 kbps VP8 plus Opus each), on one laptop over loopback:

| Path | Viewers | Loss | Mean latency | p95 |
|---|---:|---:|---:|---:|
| origin | 250 | 0% | 4.4 ms | 9.9 ms |
| origin | 400 | 0% | 6.8 ms | 14.6 ms |
| edge via QUIC | 400 | 0% | 8.4 ms | 19.9 ms |

## Where it breaks

At 500 viewers, one run in five was clean and the rest lost most of their packets, yet the relay's own drop counter stayed at zero. The macOS interface counters showed the packets being dropped in the kernel's loopback path while the load generator decrypted 500 SRTP sessions on the same CPUs. So 400 viewers is a lower bound for one machine, and finding the real ceiling needs the load generator on separate hosts.

## Limitations

VP8 and Opus only, no TURN, no authentication on WHIP/WHEP, and media over a reliable QUIC stream, which trades head-of-line blocking for simplicity.
