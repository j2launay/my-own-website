# Auditing System-1 Decision Models: Confidence, Interference, and S1-SHAP

When teams deploy large language models as routers, clinical triage filters, or prompt-injection guardrails, waiting for autoregressive token generation or Chain-of-Thought reasoning quickly becomes a bottleneck. Open-weight Jev-style "System 1" decision models address this latency constraint by replacing text generation with a single forward pass that returns typed probability distributions over declared schemas such as *Choice*, *Score*, and *Noul*. Because these models are already used in latency-sensitive security and triage paths, I recently audited eight open-weight System-1 models alongside System-2 baselines in [arXiv:2611.12521](https://arxiv.org/abs/2611.12521) and presented the findings at an [AI x Safety Barcelona event](https://luma.com/ggxnfy5f?tk=twCvGF).

## What Runtime Confidence Actually Measures

A common pitfall when integrating decision APIs is treating the returned `confidence` field as an estimate of empirical correctness. Across the seven System-1 models evaluated under Ollama v0.40.16, we found that the runtime `confidence` score matches the normalized margin $(\max p - 1/K)/(1 - 1/K)$ with zero deviation, whereas our PyTorch `jeff-serve` backend omits the field altogether. Because normalized margin is strictly monotonic in the top class probability for a fixed number of classes $K$, it works well for selective abstention when probabilities are well spread, yet it remains a dispersion metric rather than calibrated accuracy.

## Cross-Question Interference and Prompt-Injection Guardrails

Bundling multiple questions inside a single forward pass can save tokens, yet it introduces model-dependent interference. While `Laya-421M` and `Jeff-1.1-Medium` encode each question separately and show essentially zero shift, models such as `Nimble-9B` exhibit up to 15.2% flips on bundled *Choice* prompts and `Clef` models show 9.2% to 13.7% flips on *Noul* prompts depending on serialization order.

On the Tensor Trust prompt-injection benchmark augmented with hard benign negatives ($N = 300$), all six System-1 models at or above 3B parameters achieved 0.0% false positive rate across 150 benign queries. Four of them reached between 96.0% and 98.7% true positive rate at 1% false positive rate with sub-second single-pass latency, while a Chain-of-Thought baseline (`Qwen3.5-4B (CoT)`) suffered a budget-exhaustion failure mode where 59 of its 63 truncated traces occurred on attack prompts.

## Why S1-SHAP Works in Logit Space

Single-pass inference turns post-hoc perturbation analysis into an interactive workflow: a 512-coalition Shapley evaluation completes in seconds on local hardware. However, standard probability-space KernelSHAP struggles when a guardrail saturates near probability 1.0, because adding or removing an individual trigger word barely shifts the output probability once another sufficient trigger is already present.

Computing Shapley attributions in log-odds space (`S1-SHAP`) reuses the exact same model queries as probability-space KernelSHAP with zero additional inference cost. On saturated disjunctive OR logic gates, moving to logit space raised pairwise Shapley interaction recovery from 89.2% and 84.8% up to 97.8% and 96.7%. You can explore how `S1-SHAP`, `LIME`, and probability-space `KernelSHAP` behave on real prompt-injection and hard-benign examples directly in the [interactive XAI demo](demo.html).
