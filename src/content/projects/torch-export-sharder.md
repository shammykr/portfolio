---
title: Torch Export Auto-Sharder
summary: Rewrites Hugging Face causal LMs into Megatron-style tensor-parallel shards at the FX-graph level, using torch.export, with no changes to the model code.
order: 3
repo: torch-export-sharder
stack: [Python, PyTorch 2, torch.export, FX, torchrun, Gloo / NCCL]
categories: [ml]
highlights:
  - { value: '34%', label: 'less weight memory per rank' }
  - { value: '~1e-4', label: 'max logit error vs. unsharded' }
  - { value: '2', label: 'model families (GPT-2, Llama)' }
---

## The problem

Tensor parallelism usually means rewriting a model by hand with parallel layer classes. I wanted to see how far you can get by leaving the model alone and rewriting its compiled graph instead.

## Approach

The tool captures a Hugging Face model with `torch.export` (with a dynamic sequence dimension), which gives a standardized FX graph of ATen operations. A sharding pass then walks that graph:

1. **Find linear layers.** It matches `aten.addmm` nodes (GPT-2's `Conv1D`, weights shaped `[in, out]`) and `aten.linear` nodes (`nn.Linear`, weights shaped `[out, in]`).
2. **Column-parallel layers** (QKV projection, MLP up) get their output features split. GPT-2's fused QKV weight is split in three chunks so every rank keeps whole attention heads, and downstream `view` nodes are rescaled to match.
3. **Row-parallel layers** (attention output, MLP down) get their input features split and are rebuilt as `mm` followed by an `all_reduce` and the bias.
4. **Embeddings, LayerNorms and the LM head stay replicated**, so every rank produces identical logits and greedy decoding needs no extra communication.

Which layers get which treatment comes from a plan registry keyed by `config.model_type`, with regex rules over layer names. Adding a model family means adding a plan, not changing the pass.

The sharded graphs can be saved as per-rank checkpoints and run with `torchrun`, in eager mode or under `torch.compile`.

## Results

GPT-2, 2 ranks, CPU with the Gloo backend:

| World size | Weights per rank | Max logit error (eager) | Eager tok/s | torch.compile tok/s |
|---|---:|---:|---:|---:|
| 1 | 474.7 MB | 9.16e-05 | 42.9 | 51.5 |
| 2 | 312.6 MB | 1.53e-04 | 39.5 | 42.0 |

## Reading the numbers honestly

- **Memory** dropped 162 MB per rank, which is exactly half of the attention and MLP parameters. Most of what is left is the replicated embedding and tied LM head.
- **Accuracy** stays in fp32 rounding range. The error is nonzero even on one rank because rewriting `addmm` as `mm + bias` changes the summation order.
- **Throughput** does not improve on one CPU, because both ranks share the same cores and every forward pass adds 24 all-reduces over loopback. Tensor parallelism pays off across separate GPUs with NCCL.
