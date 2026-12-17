---
title: LLM Inference Optimizer
summary: Applies INT8 quantization, FP16, a pre-allocated KV cache, ONNX Runtime and TensorRT to GPT-2 models and measures what each one does to latency, memory and accuracy.
order: 2
repo: llm-inference-optimizer
stack: [Python, PyTorch, ONNX Runtime, TensorRT, Hugging Face, GitHub Actions]
categories: [ml]
highlights:
  - { value: '2.76x', label: 'faster decode, ONNX Runtime INT8 (M5)' }
  - { value: '1.89x', label: 'INT8 + KV cache on x86' }
  - { value: '1.56B', label: 'parameters, GPT-2 XL' }
---

## The problem

Every inference optimization guide promises a speedup, but the speedups depend on the hardware, the model size and what you are willing to lose in accuracy. I wanted to measure each technique the same way on the same workload, including the ones that make things worse.

## Approach

The toolkit loads GPT-2 (124M) and GPT-2 XL (1.56B) from Hugging Face and runs each strategy through one interface:

- **INT8 dynamic quantization** with `torch.ao.quantization`, converting GPT-2's `Conv1D` layers to `Linear` first
- **FP16 mixed precision** with `torch.autocast`
- **A pre-allocated KV cache** reused across decoding steps instead of growing tensors each token
- **ONNX export** of one decoding step with explicit KV inputs and outputs, run through ONNX Runtime with the TensorRT execution provider, falling back to CUDA and then CPU
- **ONNX Runtime INT8**

Each (model, strategy) pair runs in its own subprocess, so memory numbers are clean. A profiling module records CUDA peak memory and utilization, or CPU time and peak RSS when there is no GPU. The x86 numbers come from a GitHub Actions workflow, so anyone can reproduce them.

## Results

GPT-2 124M on CPU, 64 greedy tokens, median of 3 runs, against an FP32 baseline:

| Strategy | Apple M5 (ARM) | x86-64 (Xeon 8370C) |
|---|---:|---:|
| PyTorch INT8 dynamic | 1.27x | 1.62x |
| PyTorch INT8 + pre-allocated KV cache | 1.45x | 1.89x |
| ONNX Runtime INT8 | 2.76x | 1.99x |
| PyTorch INT8 + KV cache, GPT-2 XL | not run (out of RAM) | 2.76x |

## What I learned

- **FP16 on CPU is a trap.** Autocast ran at 0.07x of baseline on the M5, because the CPU has no fast FP16 path.
- **The KV cache is free speed.** Pre-allocating it gave 1.15x with no accuracy cost and cut memory allocated during generation from about 570 MB to 170 MB.
- **Quantization has a measurable price.** Perplexity rose from 58.86 to 63.50 with PyTorch INT8 on ARM, and to 89.38 with ONNX Runtime INT8. The fastest option is not always the right one.
