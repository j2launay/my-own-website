# Bridging Clinical LLMs, FHIR Interoperability, and Human-Centered Explanations

Much of my work sits between two worlds that rarely move at the same speed: production healthcare pipelines that demand strict structural reliability, and academic research on how human users actually read AI explanations. Looking across our recent clinical LLM evaluations and our CSCW 2025 user study highlights how tightly those two concerns are connected.

## From Unstructured Notes to Interoperable FHIR Bundles

Healthcare records contain rich clinical observations locked inside free-text notes, yet downstream hospital systems rely on interoperable standards such as Fast Healthcare Interoperability Resources (FHIR). In our [Applied Sciences study](https://www.mdpi.com/2076-3417/15/6/3379) evaluating LLMs on real clinical reports across mammography and dermatology, single-shot prompting frequently missed nested schema constraints or introduced subtle resource-mapping hallucinations.

Introducing a two-step iterative correction workflow noticeably improved structural completeness and mapping precision compared to naive one-pass extraction, while few-shot examples helped formatting at the risk of over-anchoring on example patterns. In clinical informatics, prompt architecture acts less like creative writing and more like defensive schema engineering.

## Why Explanation Representation Shapes User Confidence

Even when a model extracts structured records or suggests a diagnostic hypothesis accurately, clinicians and end-users still need to decide how much to trust it. In our [CSCW 2025 paper](https://dl.acm.org/doi/10.1145/3711011), we evaluated three families of local explanations—feature attributions, rule-based explanations, and counterfactuals—rendered either textually or graphically across two domains.

Our empirical results revealed a clean separation between two dimensions that are often conflated in XAI research: the choice of explanation technique primarily drove how well users understood the model's behavior, whereas the visual representation (graphical versus text-based) shaped users' confidence. Building trustworthy clinical AI therefore requires getting both layers right—faithful underlying attributions paired with an interface representation calibrated to avoid false certainty.
