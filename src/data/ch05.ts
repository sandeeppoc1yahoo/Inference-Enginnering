import type { Chapter } from "../types";

const chapter: Chapter = {
  id: "techniques",
  number: "05",
  title: "Techniques",
  icon: "zap",
  blurb: "Quantization, speculative decoding, KV caching, parallelism and disaggregation: the core levers for faster, cheaper inference.",
  lessons: [
    {
      id: "quantization-formats",
      title: "Why Quantization Works",
      summary: "Lower-precision numbers cut compute and memory traffic, but the format and granularity decide how much quality you keep.",
      minutes: 8,
      goals: [
        "Explain why lower precision speeds up both prefill and decode",
        "See how rounding errors compound",
        "Identify the main inference number formats",
        "Compare floating-point and integer formats",
        "Choose tensor, channel or block granularity"
      ],
      steps: [
        {
          kind: "Concept",
          title: "One change, two bottlenecks",
          body: [
            "Quantization lowers the precision of model weights and other values. Prefill is compute-bound, so moving to lower-precision Tensor Cores raises available FLOPS. Decode is memory-bound, so loading fewer bytes per value effectively increases memory bandwidth.",
            "The gain is not linear because conversion and scale handling add overhead. Even so, moving down one precision level usually gives 30–50% better LLM performance. That headroom can also pay for prefix caching, speculation and disaggregation."
          ],
          points: [
            "Prefill gains from faster low-precision Tensor Cores",
            "Decode gains from loading fewer bytes per value",
            "Expect roughly 30–50% better performance per precision step"
          ],
          callout: {
            tone: "insight",
            title: "The main tradeoff",
            text: "Quantization is the one core technique that can reduce output quality. Everything else in this chapter is designed to be lossless."
          },
          scene: {
            kind: "compare",
            left: {
              title: "Prefill · compute-bound",
              tone: "peach",
              items: [
                "Whole prompt runs in parallel",
                "Lower precision means faster Tensor Cores",
                "Sets time to first token"
              ]
            },
            right: {
              title: "Decode · memory-bound",
              tone: "sky",
              items: [
                "One token per forward pass",
                "Lower precision means fewer bytes loaded",
                "Sets tokens per second"
              ]
            },
            caption: "Cutting precision to half helps both phases, but for different reasons."
          }
        },
        {
          kind: "Concept",
          title: "Rounding errors compound",
          body: [
            "Lower precision stores fewer digits, so each value carries a small error. Multiplication and long chains of operations amplify that error. The book uses π to show the effect: 3.14159 cubed is about 31.006, 3.14 cubed is about 30.959, and 3 cubed is only 27.",
            "This is why quality is never guaranteed by a format name. A single rounded weight may be harmless, but LLM values flow through many layers and attention steps. Each operation reuses the results of earlier ones, so small differences can add up."
          ],
          points: [
            "A format stores values with finite precision",
            "Repeated operations amplify small rounding errors",
            "Test quality on the real model and workload"
          ],
          formula: {
            expr: "3.14159³ ≈ 31.006   ·   3.14³ ≈ 30.959   ·   3³ = 27",
            note: "Fewer kept digits can move a result much further than it looks."
          },
          scene: {
            kind: "bars",
            bars: [
              { label: "Full precision", value: 31.006, display: "31.006", tone: "sage" },
              { label: "3.14", value: 30.959, display: "30.959", tone: "yellow" },
              { label: "3", value: 27, display: "27", tone: "rose" }
            ],
            caption: "Cube the same number at three precisions. The visible error grows quickly."
          }
        },
        {
          kind: "Mechanism",
          title: "A field guide to formats",
          body: [
            "Models usually train in BF16 or FP16, while most inference runs at 16, 8 or 4 bits. FP8 arrived with Hopper, and Blackwell added microscaling formats such as MXFP8 and MXFP4. NVFP4 is NVIDIA's proprietary four-bit format. Integer formats such as INT8 and INT4 also exist.",
            "Floating-point formats include an exponent, which preserves a wide dynamic range and protects outliers. Integer formats spend bits on the value itself and rely on a scale factor. For quality-sensitive production, the book recommends floating point, with FP8 or MXFP8 as the practical sweet spot."
          ],
          points: [
            "The main inference widths are 16, 8 and 4 bits",
            "FP8 and MXFP8 are strong production defaults",
            "FP4 formats are promising but need careful quality checks"
          ],
          scene: {
            kind: "timeline",
            items: [
              { label: "FP32", sub: "Kepler · 2012 · almost never used for inference", tone: "ink" },
              { label: "FP16 / BF16", sub: "Pascal / Ampere · common training and inference", tone: "sky" },
              { label: "FP8", sub: "Hopper · 2022 · 8-bit floating point", tone: "peach" },
              { label: "MXFP8", sub: "Blackwell · one scale per 32 values", tone: "yellow" },
              { label: "MXFP4 / NVFP4", sub: "Blackwell · 4-bit options", tone: "lilac" }
            ],
            caption: "The format timeline moves toward fewer bits, with floating point dominating inference."
          }
        },
        {
          kind: "Mechanism",
          title: "Dynamic range and scale factors",
          body: [
            "A number format has a precision (its bit width), a type (integer or float) and a scale factor. Dynamic range is the span from the smallest to the largest value it can hold. This matters because model activations and weights contain outliers that can break a narrow format.",
            "Floating point splits its bits into sign, exponent and mantissa. FP8 E4M3, for example, uses four exponent bits, three mantissa bits and one sign bit. Integers have only a sign and value, so they depend heavily on their scale to handle the range."
          ],
          points: [
            "Dynamic range protects large outlier values",
            "FP8 E4M3 means 4 exponent, 3 mantissa and 1 sign bit",
            "Integer formats need scales to cover the same range"
          ],
          scene: {
            kind: "compare",
            left: {
              title: "Floating point",
              tone: "sky",
              items: [
                "Stores sign, exponent and mantissa",
                "Wide dynamic range handles outliers",
                "FP8 / MXFP8 recommended for quality"
              ]
            },
            right: {
              title: "Integer",
              tone: "yellow",
              items: [
                "Stores sign and value bits",
                "Relies on a scale factor for range",
                "INT8 and INT4 are common in local models"
              ]
            },
            caption: "Floating point buys range. Integer buys value bits at the cost of scale sensitivity."
          }
        },
        {
          kind: "Recap",
          title: "Granularity: how many values share a scale?",
          body: [
            "Granularity controls how many values share one scale factor. Tensor-level quantization uses one scale for a whole tensor, channel-level uses one per feature vector, and block-level uses one for a small group of values. Finer granularity preserves outliers better but adds scale storage and compute.",
            "MXFP8 and MXFP4 use one scale per 32 parameters. NVFP4 uses a block size of 16 plus a secondary 32-bit global scale, and Blackwell applies scales inside Tensor Cores to limit overhead. For local models, GGUF is a popular container for heavily quantized checkpoints."
          ],
          points: [
            "Finer blocks protect outliers and improve quality",
            "Finer blocks add scale storage and compute overhead",
            "MXFP8 scales per 32 values; NVFP4 uses blocks of 16"
          ],
          callout: {
            tone: "tip",
            title: "Practical recipe",
            text: "Start with FP8 or MXFP8 on linear weights. Add KV-cache quantization only after measuring quality. Leave attention and softmax at higher precision unless you can test the loss."
          },
          scene: {
            kind: "memory",
            blocks: [
              { label: "Tensor-level", value: "1 scale for all values", tone: "rose", span: 3 },
              { label: "Channel-level", value: "1 scale per feature vector", tone: "yellow", span: 3 },
              { label: "Block-level", value: "1 scale per 32 or 16 values", tone: "sage", span: 2 }
            ],
            total: "finer scale groups →",
            caption: "More scale factors preserve accuracy, but cost memory and arithmetic."
          }
        }
      ]
    },
    {
      id: "quantization-quality",
      title: "Quantizing Without Losing Quality",
      summary: "Quantization is a dial, not a switch: choose what to convert, protect sensitive parts and prove the result with three quality gates.",
      minutes: 8,
      goals: [
        "Compare quantization-aware training with post-training quantization",
        "Rank model components by sensitivity",
        "Apply a moderate FP8 recipe",
        "Check quality with three kinds of tests",
        "Balance speed gains against quality risk"
      ],
      steps: [
        {
          kind: "Concept",
          title: "QAT or PTQ?",
          body: [
            "Quantization-aware training learns weights and scales together, so the model adapts while it trains. Post-training quantization, or PTQ, converts finished weights and uses calibration data instead. Open-model users normally use PTQ because they start from an existing checkpoint.",
            "NVIDIA TensorRT Model Optimizer, or ModelOpt, is an open-source PTQ tool that also supports pruning, distillation and sparsity. Its outputs work with vLLM, SGLang and TensorRT-LLM. Released examples include GPT-OSS in MXFP4 and Kimi K2 Thinking in INT4."
          ],
          points: [
            "QAT adapts weights and scales during training",
            "PTQ converts finished weights with calibration",
            "ModelOpt output works across major inference engines"
          ],
          scene: {
            kind: "compare",
            left: {
              title: "Quantization-aware training",
              tone: "sage",
              items: [
                "Weights and scales learn together",
                "Requires training data and compute",
                "Best when you control training"
              ]
            },
            right: {
              title: "Post-training quantization",
              tone: "peach",
              items: [
                "Converts an existing checkpoint",
                "Uses calibration data",
                "Standard path for open models"
              ]
            },
            caption: "Two paths to low precision. Open-model users usually take the right one."
          }
        },
        {
          kind: "Mechanism",
          title: "The sensitivity ladder",
          body: [
            "Not every part of a model tolerates low precision. Sensitivity rises from weights, especially linear layers, to activations, then the KV cache, and finally attention. Attention is the most fragile because every result depends on earlier attention values, and softmax is especially easy to hurt.",
            "Early and late layers may also need their original precision. Activation functions themselves are rarely quantized. The safest plan starts with weights, adds selected activations, and treats the KV cache as a measured risk rather than an automatic win."
          ],
          points: [
            "Weights are the safest place to start",
            "The KV cache is moderately sensitive",
            "Attention and softmax are the most sensitive"
          ],
          callout: {
            tone: "warning",
            title: "Errors compound in the cache",
            text: "Each generated token reuses prior KV entries. A small error in the cache can affect every later token, so validate cache quantization on long outputs."
          },
          scene: {
            kind: "stack",
            layers: [
              { label: "Attention & softmax", sub: "Most sensitive · often kept at full precision", tone: "rose" },
              { label: "KV cache", sub: "Moderately sensitive · errors accumulate per token", tone: "yellow" },
              { label: "Activations", sub: "Convert selected tensors carefully", tone: "sky" },
              { label: "Weights & linear layers", sub: "Least sensitive · start here", tone: "sage" }
            ],
            caption: "Work up the ladder only after the lower level passes quality checks."
          }
        },
        {
          kind: "Tradeoff",
          title: "A moderate FP8 recipe",
          body: [
            "A moderate production recipe uses FP8 or MXFP8 on selected linear layers, some activations, and often the KV cache. Leave attention components, especially softmax, at their original precision. This captures most of the speed gain while keeping the riskiest operations unchanged.",
            "The right level depends on the model. Larger models are less sensitive per parameter, but they still contain fragile layers. Treat quantization as a scale: move one component at a time, measure quality, and stop before the loss becomes noticeable."
          ],
          points: [
            "Use FP8 or MXFP8 on selected linear layers",
            "Quantize the KV cache only with evidence",
            "Keep softmax and attention at higher precision"
          ],
          scene: {
            kind: "memory",
            blocks: [
              { label: "Linear weights", value: "FP8 / MXFP8", tone: "sage", span: 4 },
              { label: "Selected activations", value: "FP8", tone: "sky", span: 2 },
              { label: "KV cache", value: "FP8 (optional)", tone: "yellow", span: 2 },
              { label: "Attention", value: "FP16 / BF16", tone: "rose", span: 2 }
            ],
            total: "moderate recipe",
            caption: "Most compute gets lower precision. The most sensitive path stays protected."
          }
        },
        {
          kind: "Practice",
          title: "Three quality gates",
          body: [
            "The target is zero perceptible loss. Measure it three ways against the original model. Perplexity should rise as little as possible. Public intelligence benchmarks such as MMLU or SWE-bench should hold up. Custom product evals must still pass on the tasks your users actually send.",
            "Do not overreact to tiny score changes. Benchmark results vary between runs, so accept differences that are indistinguishable from noise. Also test realistic sequence lengths and batch sizes, because quality and speed both depend on how the model is served."
          ],
          points: [
            "Perplexity: lower is better; watch the increase",
            "Benchmarks: check broad capability did not drop",
            "Product evals: verify your real workload still passes"
          ],
          scene: {
            kind: "pillars",
            center: "Zero perceptible loss",
            satellites: [
              { label: "Perplexity", sub: "Minimal increase vs original", tone: "peach" },
              { label: "Benchmarks", sub: "MMLU · SWE-bench", tone: "sky" },
              { label: "Product evals", sub: "Your hardest real cases", tone: "sage" },
              { label: "Run-to-run noise", sub: "Ignore differences within noise", tone: "yellow" }
            ],
            caption: "Three gates and one sanity check before a quantized model ships."
          }
        },
        {
          kind: "Recap",
          title: "Pick your risk level on purpose",
          body: [
            "Quantization improves TTFT, TPS and throughput, and frees memory for caching and speculation. Those gains grow as precision falls, but so does quality risk. The practical skill is choosing the lowest precision that still passes all three quality gates on your own traffic.",
            "Start with weights at FP8 or MXFP8. Add KV-cache quantization if long-context quality holds. Try four-bit formats only with strong evaluation, and remember that many other techniques in this chapter are lossless. A safe team ships the fast model that still sounds like the original."
          ],
          points: [
            "More aggressive formats give more speed and more risk",
            "Use product evals to set the stopping point",
            "Prefer lossless techniques when quality risk is unacceptable"
          ],
          callout: {
            tone: "tip",
            title: "Ship the safe win first",
            text: "FP8 on linear weights is usually the first win. Cache quantization is the next experiment, not the default."
          },
          scene: {
            kind: "quadrant",
            xLabel: "Speed gain",
            yLabel: "Quality retained",
            points: [
              { label: "FP8 weights", x: 0.35, y: 0.9, tone: "sage" },
              { label: "FP8 + KV cache", x: 0.55, y: 0.72, tone: "sky" },
              { label: "MXFP8 selection", x: 0.68, y: 0.6, tone: "yellow" },
              { label: "Aggressive FP4", x: 0.9, y: 0.32, tone: "rose" }
            ],
            caption: "Move right for speed, but only while the quality point stays above your bar."
          }
        }
      ]
    },
    {
      id: "speculative-decoding",
      title: "Speculative Decoding",
      summary: "A fast speculator proposes several tokens, and the target model checks them all in one pass, cutting decode latency without changing output quality.",
      minutes: 9,
      goals: [
        "Describe the draft, validate and accept loop",
        "Explain why acceptance falls with draft depth",
        "Compare a separate draft model with the target model",
        "Contrast Medusa and EAGLE heads",
        "Choose between n-gram, lookahead and model-based speculation"
      ],
      steps: [
        {
          kind: "Mechanism",
          title: "Draft, validate, accept",
          body: [
            "Decode is memory-bandwidth bound. At low to moderate batch sizes, compute sits idle while weights load. Speculation fills that idle compute by drafting several tokens, then asking the target model to check all of them in a single forward pass.",
            "The target accepts the valid prefix and generates one extra token. If N drafts are accepted, the pass produces N+1 tokens. Validation is much cheaper than generation, like checking a Sudoku answer instead of solving it. The gain depends on draft cost, draft length and acceptance rate."
          ],
          points: [
            "A speculator drafts several candidate tokens",
            "The target validates them in one forward pass",
            "Accepting N drafts yields N+1 tokens per pass"
          ],
          callout: {
            tone: "insight",
            title: "Latency, not acceptance alone",
            text: "Speculation improves TPS and inter-token latency only. It does not reduce TTFT, because the prompt still needs a full prefill."
          },
          scene: {
            kind: "flow",
            packet: "4 drafts",
            nodes: [
              { label: "Speculator", sub: "Drafts N candidate tokens", tone: "yellow" },
              { label: "Target model", sub: "Validates all N in one pass", tone: "peach" },
              { label: "Accept prefix", sub: "Keep tokens until first mismatch", tone: "sage" },
              { label: "Emit N+1", sub: "Accepted prefix plus one new token", tone: "sky" }
            ],
            loop: true,
            caption: "One target forward pass can emit several tokens. Then the loop repeats."
          }
        },
        {
          kind: "Tradeoff",
          title: "Acceptance falls with depth",
          body: [
            "Acceptance is high for the first draft token and drops for later positions. One rejected token rejects the whole suffix, so a long draft can waste work. Higher sampling temperature lowers acceptance because the output is less predictable, and some subjects are harder to draft than others.",
            "Speculation is also self-limiting. When batches grow large, decode already uses the GPU well and there is little spare compute. Engines such as TensorRT-LLM can disable speculation dynamically when large batches saturate the GPU's compute."
          ],
          points: [
            "Later draft positions are accepted less often",
            "One mismatch rejects every token after it",
            "High temperature and large batches reduce the benefit"
          ],
          scene: {
            kind: "matrix",
            rows: ["Low temp", "Medium temp", "High temp"],
            cols: ["Draft 1", "Draft 2", "Draft 3", "Draft 4", "Draft 5"],
            cells: [
              0.96, 0.9, 0.82, 0.72, 0.61,
              0.9, 0.78, 0.65, 0.52, 0.4,
              0.8, 0.62, 0.46, 0.32, 0.21
            ],
            legend: ["Low acceptance", "High acceptance"],
            xLabel: "Draft position →",
            yLabel: "Sampling",
            caption: "Draft tokens get riskier deeper in the sequence, especially at high temperature."
          }
        },
        {
          kind: "Concept",
          title: "Draft-target models",
          body: [
            "The simplest design pairs a separate draft model with the original target model. Pick a draft with high acceptance and low cost, usually a smaller model from the same family so the tokenizer and behavior match. The book's rule of thumb is at least 10× smaller by parameter count.",
            "This works without extra training, and fine-tuning or distillation can raise acceptance. Its cost is overhead: extra draft weights, activations, KV cache, draft prefill and orchestration. Inference engines handle that coordination so the client only sees a faster decode loop."
          ],
          points: [
            "Use a draft from the same model family",
            "Aim for a draft at least 10× smaller",
            "Budget for extra weights, cache and orchestration"
          ],
          scene: {
            kind: "stats",
            stats: [
              { value: "≥10×", label: "Smaller draft", sub: "By parameter count", tone: "yellow" },
              { value: "N+1", label: "Tokens per pass", sub: "Accepted drafts plus one", tone: "sage" },
              { value: "0", label: "TTFT gain", sub: "Prefill is unchanged", tone: "rose" }
            ],
            caption: "Draft-target speculation is simple to start and bounded by acceptance."
          }
        },
        {
          kind: "Mechanism",
          title: "Medusa and EAGLE",
          body: [
            "Medusa fine-tunes the target and adds 2–4 extra decoder heads that emit sequential drafts. Those drafts are validated on the next pass. Draft count and acceptance stay limited, so Medusa was not widely used in production, but it inspired a stronger approach.",
            "EAGLE trains a small purpose-built draft model from scratch. It reads hidden states from an early, middle and late layer, often has under 1B parameters, and can emit up to 8 draft tokens. It attaches to the target module, so one forward pass runs both models without extra CPU round trips."
          ],
          points: [
            "Medusa adds 2–4 heads to a fine-tuned target",
            "EAGLE uses hidden states from three layer depths",
            "EAGLE drafts up to 8 tokens and is often under 1B parameters"
          ],
          scene: {
            kind: "compare",
            left: {
              title: "Medusa",
              tone: "yellow",
              items: [
                "Adds 2–4 decoder heads to the target",
                "Heads emit sequential drafts",
                "Limited draft count and acceptance"
              ]
            },
            right: {
              title: "EAGLE",
              tone: "sage",
              items: [
                "Purpose-built draft model",
                "Reads early, middle and late hidden states",
                "Up to 8 drafts; often under 1B parameters"
              ]
            },
            caption: "Both avoid a separate target call. EAGLE is the general go-to when you can train heads."
          }
        },
        {
          kind: "Recap",
          title: "N-grams, lookahead, and when to speculate",
          body: [
            "N-gram speculation needs no draft model. During prefill it records which token sequences follow each starting token in the prompt. During decode it looks up the new token and drafts the matching suffix. Accepted runs can exceed 10 tokens when output repeats the input, such as code completion or revision.",
            "Lookahead Decoding builds its n-gram dictionary during inference instead. That is more general and less dependent on repeated context, but it needs extra compute. In practice, speculate at low batch sizes and let the engine turn speculation off when large batches saturate compute."
          ],
          points: [
            "N-gram speculation shines when output copies input",
            "Lookahead builds n-grams at runtime for more generality",
            "Speculation helps low-batch decode, then yields to throughput"
          ],
          callout: {
            tone: "tip",
            title: "Start with what the engine supports",
            text: "Draft-target and EAGLE are common engine features. Try them on live traffic before writing a custom speculator."
          },
          scene: {
            kind: "flow",
            packet: "code context",
            nodes: [
              { label: "Prefix", sub: "Code or prompt context", tone: "sky" },
              { label: "N-gram table", sub: "Token → observed suffix", tone: "yellow" },
              { label: "Draft >10", sub: "Matching run found", tone: "sage" },
              { label: "Validate", sub: "Target checks prefix", tone: "peach" },
              { label: "Accept", sub: "Fast code completion", tone: "mint" }
            ],
            caption: "N-gram speculation turns repeated context into a long accepted draft."
          }
        }
      ]
    },
    {
      id: "caching-and-routing",
      title: "Reusing the KV Cache",
      summary: "Prefix caching skips repeated prefill, tiered storage keeps more cache alive, and cache-aware routing sends related requests to the replica that already holds their context.",
      minutes: 9,
      goals: [
        "Walk through a prefix-cache hit and miss",
        "Place KV blocks across the four memory tiers",
        "Route related requests to warm replicas",
        "Reduce pressure from long contexts",
        "Apply a cache-first serving checklist"
      ],
      steps: [
        {
          kind: "Mechanism",
          title: "Prefix caching, token by token",
          body: [
            "During prefill an engine builds a KV cache, then updates it for each decoded token. Prefix caching lets a new request reuse cached keys and values from an earlier one. The match stops at the first token that differs, because every later token depends on the earlier sequence.",
            "The book's example compares “Weather in …” and “Weather in …?”. They share the first two tokens, so the second request skips their prefill. If token three differs, a shared token four is not reused. Put stable content first and novel content as late as possible."
          ],
          points: [
            "A prefix hit skips prefill for matching tokens",
            "The match stops at the first differing token",
            "Stable system prompts and context belong at the front"
          ],
          scene: {
            kind: "tokens",
            tokens: [
              { text: "Weather", note: "hit", tone: "sage" },
              { text: "in", note: "hit", tone: "sage" },
              { text: "Paris", note: "miss", tone: "rose" },
              { text: "today", note: "unreachable", tone: "ink" },
              { text: "London", note: "new branch", tone: "yellow" },
              { text: "today", note: "recomputed", tone: "yellow" }
            ],
            note: "Request A: Weather · in · Paris · today     Request B: Weather · in · London · today",
            caption: "The cache covers the first two tokens. The differing third token blocks reuse of later matches."
          }
        },
        {
          kind: "Mechanism",
          title: "Four tiers for the KV cache",
          body: [
            "Engines reserve part of free VRAM for the KV cache. Suppose TensorRT-LLM is set to 0.8 on a B200 with 180 GB of VRAM, and weights and buffers use 100 GB. That leaves 80 GB, so the cache gets 0.8 × 80 = 64 GB. When it fills, entries are evicted and misses rise.",
            "Caches can also spill across four tiers. G1 is GPU VRAM, the fastest and smallest. G2 is host CPU RAM. G3 is local SSD. G4 is networked SSD. GPU-to-CPU links are fast on systems such as GB200, and NVIDIA Dynamo's KV Block Manager moves blocks between tiers so hot data stays close."
          ],
          points: [
            "Reserve VRAM for KV cache after weights and buffers",
            "G1 VRAM is fastest; G4 networked SSD is slowest",
            "A block manager keeps hot KV blocks in fast memory"
          ],
          formula: {
            expr: "(180 GB − 100 GB) × 0.8 = 64 GB for KV cache",
            note: "TensorRT-LLM free-memory fraction of 0.8 on a B200."
          },
          scene: {
            kind: "flow",
            nodes: [
              { label: "G1 · VRAM", sub: "Fastest · tens of GB", tone: "peach" },
              { label: "G2 · Host RAM", sub: "Fast CPU memory", tone: "yellow" },
              { label: "G3 · Local SSD", sub: "5–10 GB/s", tone: "sky" },
              { label: "G4 · Network SSD", sub: "Shared across replicas", tone: "ink" }
            ],
            caption: "Move colder blocks down the tiers. Hot blocks stay in G1."
          }
        },
        {
          kind: "Practice",
          title: "Cache-aware routing",
          body: [
            "Least-busy routing sends each request to the replica with the fewest active requests. That balances load, but it ignores cache locality. A better policy sends a user's related requests, such as chat turns or questions about one codebase, to the same replica so they hit its warm prefix cache.",
            "A global G4 cache lets every replica reach cached sequences and survives node cycling or scale-to-zero. Even then, a hit in a replica's own G1 is faster. Routing should consider both available load and whether the target replica already holds the needed prefix or LoRA adapter."
          ],
          points: [
            "Least-busy routing ignores prefix locality",
            "Pin related requests to the same warm replica",
            "A global cache survives restarts but costs more latency"
          ],
          scene: {
            kind: "compare",
            left: {
              title: "Least-busy routing",
              tone: "rose",
              items: [
                "Spreads requests evenly",
                "Each turn may land on a cold replica",
                "Repeated prefill for related prompts"
              ]
            },
            right: {
              title: "Cache-aware routing",
              tone: "sage",
              items: [
                "Sends related turns to one replica",
                "Prefix cache hits on later turns",
                "Falls back to a global G4 cache"
              ]
            },
            caption: "The same number of requests can do very different amounts of work."
          }
        },
        {
          kind: "Tradeoff",
          title: "Long context pressure",
          body: [
            "Context is “long” when its KV cache causes problems. Thresholds often appear beyond 32K, 64K or 128K tokens, depending on model, hardware, engine and traffic. RoPE and other scaling methods extend the window, but KV cache size and attention cost grow with sequence length, so attention can dominate VRAM.",
            "Model-specific fixes include sliding-window, compressed and sparse attention. General fixes are FlashAttention for fewer memory reads and writes, PagedAttention for less fragmentation and duplication, and chunked prefill for running input chunks alongside decode. If VRAM still runs out, split the work across GPUs."
          ],
          points: [
            "Long-context trouble often starts beyond 32K–128K tokens",
            "FlashAttention cuts memory traffic; PagedAttention cuts waste",
            "Chunked prefill and multi-GPU serving add headroom"
          ],
          scene: {
            kind: "bars",
            bars: [
              { label: "8K tokens", value: 1, display: "1× KV", tone: "sage" },
              { label: "32K tokens", value: 4, display: "4×", tone: "yellow" },
              { label: "64K tokens", value: 8, display: "8×", tone: "peach" },
              { label: "128K tokens", value: 16, display: "16×", tone: "rose" }
            ],
            caption: "KV cache and attention work grow with context length. Plan VRAM before enabling long windows."
          }
        },
        {
          kind: "Recap",
          title: "A cache-first serving checklist",
          body: [
            "Treat the KV cache as a first-class resource. Keep per-request caching on by default, place stable prompt content first, and route related requests to the replica that already holds their prefix. Reserve VRAM for cache, and use tiers for colder blocks instead of throwing them away.",
            "Then test the long-context path. Try 32K and beyond, watch for evictions, and tune FlashAttention, PagedAttention, chunked prefill and parallelism before blaming the model. Most cache wins come from ordering and routing, not from exotic storage."
          ],
          points: [
            "Order prompts: stable content first, new content last",
            "Route by prefix and adapter, then by load",
            "Benchmark long contexts and watch eviction rates"
          ],
          callout: {
            tone: "tip",
            title: "Cheapest TTFT win",
            text: "A long system prompt shared by every request is a prefix-cache jackpot. Keep it identical, down to whitespace."
          },
          scene: {
            kind: "timeline",
            items: [
              { label: "Order", sub: "Stable prefix first, novel text last", tone: "peach" },
              { label: "Route", sub: "Related turns to the warm replica", tone: "yellow" },
              { label: "Reserve", sub: "Size KV cache from free VRAM", tone: "sky" },
              { label: "Tier", sub: "Hot in G1, cold in G2–G4", tone: "sage" },
              { label: "Stress", sub: "Benchmark 32K+ and evictions", tone: "lilac" }
            ],
            caption: "Five habits that turn prefix reuse into a reliable latency win."
          }
        }
      ]
    },
    {
      id: "model-parallelism",
      title: "Splitting a Model Across GPUs",
      summary: "When weights and KV cache do not fit on one GPU, tensor, expert and pipeline parallelism divide the work, and topology decides the cost.",
      minutes: 9,
      goals: [
        "Estimate whether a model fits in GPU memory",
        "Explain how tensor parallelism splits each layer",
        "Explain how expert parallelism distributes MoE experts",
        "Compare intra-node and multi-node tradeoffs",
        "Choose a parallel layout for dense and MoE models"
      ],
      steps: [
        {
          kind: "Practice",
          title: "Does it fit?",
          body: [
            "Start with a simple estimate. In FP8, 1B parameters take roughly 1 GB of VRAM. DeepSeek-V3.1 has 671B parameters, so its weights alone nearly fill a single 192 GB B200. Four B200s provide 720 GB, which still leaves almost no room for the KV cache.",
            "KV cache often takes 80% or more of the VRAM left after weights, so production commonly uses a full 8×B200 node. Estimate weights from precision and parameter count, add expected KV allocation, then round up to an available instance. Even a midsize model may justify extra GPUs for larger caches and lower latency."
          ],
          points: [
            "FP8 needs about 1 GB per billion parameters",
            "Budget KV cache on top of weights, often 80%+ of what remains",
            "Round the total up to a real GPU instance size"
          ],
          formula: {
            expr: "671B weights × ~1 GB/B ≈ 671 GB   →   8×B200 node for weights + KV",
            note: "One B200 has 192 GB. Four give 720 GB, enough for weights only."
          },
          scene: {
            kind: "memory",
            blocks: [
              { label: "Weights", value: "671 GB · FP8", tone: "peach", span: 671 },
              { label: "KV cache + headroom", value: "≈ 865 GB left", tone: "sage", span: 865 }
            ],
            total: "1,536 GB · 8×B200",
            caption: "Weights get the model loaded. The remaining memory is where serving capacity comes from."
          }
        },
        {
          kind: "Mechanism",
          title: "Tensor parallelism: split every layer",
          body: [
            "Tensor parallelism splits tensors inside each layer across GPUs. Each GPU reads part of the weights and computes part of each matrix multiplication. Before the next layer, the GPUs must combine their partial results with an all-reduce, which is a synchronisation point.",
            "Because every layer needs that communication, TP depends on fast links such as NVLink and NVSwitch inside a node. It is the default for low-latency multi-GPU serving. More TP can raise per-user TPS when the model and sequences are large enough for a faster forward pass to outweigh the all-reduce cost."
          ],
          points: [
            "TP splits weights and matmuls within each layer",
            "Every layer ends with an all-reduce across GPUs",
            "It needs fast intra-node links and favors low latency"
          ],
          scene: {
            kind: "flow",
            packet: "all-reduce",
            nodes: [
              { label: "Layer weights", sub: "One transformer layer", tone: "sky" },
              { label: "Shard per GPU", sub: "Each GPU holds a slice", tone: "yellow" },
              { label: "Partial matmul", sub: "GPUs compute in parallel", tone: "peach" },
              { label: "All-reduce", sub: "Combine partial results", tone: "sage" },
              { label: "Next layer", sub: "Continue down the stack", tone: "mint" }
            ],
            caption: "Tensor parallelism trades communication at every layer for parallel math and memory."
          }
        },
        {
          kind: "Mechanism",
          title: "Expert parallelism: one expert, one GPU",
          body: [
            "Expert parallelism is for mixture-of-experts models. Each expert lives wholly on one GPU, and tokens are routed to the GPUs that hold their selected experts. With 128 experts on eight GPUs, EP8 gives 16 experts per GPU. Each GPU also keeps a small copy of the router.",
            "In-expert work runs locally, and total system throughput rises because more tokens run at once. EP needs less communication than TP because it does not all-reduce every layer, so it scales better across nodes. Many large models combine TP for attention with EP for the sparse MoE layers."
          ],
          points: [
            "Each expert sits wholly on one GPU",
            "128 experts across EP8 means 16 experts per GPU",
            "EP scales out better than TP because it avoids per-layer all-reduce"
          ],
          scene: {
            kind: "stats",
            stats: [
              { value: "128", label: "Experts", sub: "In the model", tone: "sky" },
              { value: "EP8", label: "Eight GPUs", sub: "Each holds a full expert set", tone: "peach" },
              { value: "16", label: "Experts per GPU", sub: "128 ÷ 8", tone: "sage" },
              { value: "1", label: "Router copy", sub: "Replicated on every GPU", tone: "yellow" }
            ],
            caption: "Expert parallelism distributes whole experts and sends each token to the GPUs it needs."
          }
        },
        {
          kind: "Tradeoff",
          title: "Inside a node and across nodes",
          body: [
            "NVLink and NVSwitch are much faster than the network between nodes. Hopper NVLink reaches up to 900 GB/s and Blackwell up to 1,800 GB/s, while InfiniBand offers up to 400 Gb/s per NIC. Place communication-heavy splits inside a node and use slower links only where the traffic pattern allows it.",
            "Dense models often use TP inside a node and pipeline parallelism across nodes, such as TP8PP2. MoE models can use that layout or EP16. TP8PP2 tends to favor per-user latency, while EP16 favors aggregate throughput. Without a real need, spend extra nodes on replicas or disaggregation instead."
          ],
          points: [
            "NVLink is far faster than inter-node networking",
            "Dense multi-node often uses TP8PP2; MoE may use EP16",
            "TP8PP2 favors latency; EP16 favors throughput"
          ],
          scene: {
            kind: "compare",
            left: {
              title: "TP8 PP2 · latency",
              tone: "peach",
              items: [
                "TP inside each node, pipeline across two nodes",
                "Faster per-user token stream",
                "Good fit for dense models"
              ]
            },
            right: {
              title: "EP16 · throughput",
              tone: "sage",
              items: [
                "Experts spread across 16 GPUs",
                "More tokens processed in parallel",
                "Good fit for large MoE models"
              ]
            },
            caption: "The best layout depends on the model type and on whether latency or total output matters more."
          }
        },
        {
          kind: "Recap",
          title: "Choose a topology",
          body: [
            "First ask whether one GPU can hold weights, KV cache and working memory. If it can, spend extra money on replicas or disaggregation before splitting layers. If it cannot, use tensor parallelism inside a node for dense models or attention, and expert parallelism for large MoE layers.",
            "For multi-node serving, choose TP8PP2 when per-user latency is the priority and EP16 when aggregate throughput is the priority. Always place the heaviest communication on the fastest interconnect available. Topology-aware placement matters as much as the raw number of GPUs."
          ],
          points: [
            "Fit on one GPU first; add replicas before splitting",
            "Use TP for dense and attention; EP for large MoE",
            "Match the layout to latency or throughput goals"
          ],
          callout: {
            tone: "warning",
            title: "Communication is the tax",
            text: "Each parallel layout adds synchronisation or token routing. More GPUs only help when the faster work outweighs that communication."
          },
          scene: {
            kind: "quadrant",
            xLabel: "Scale-out and total throughput",
            yLabel: "Per-user latency",
            points: [
              { label: "TP8 dense", x: 0.22, y: 0.88, tone: "peach" },
              { label: "TP8 PP2 dense", x: 0.58, y: 0.62, tone: "sky" },
              { label: "TP8 PP2 MoE", x: 0.7, y: 0.56, tone: "yellow" },
              { label: "EP16 MoE", x: 0.9, y: 0.28, tone: "sage" }
            ],
            caption: "A practical map. Pick the region that matches the model and the product goal."
          }
        }
      ]
    },
    {
      id: "disaggregated-serving",
      title: "Disaggregated Serving",
      summary: "Separating compute-bound prefill from memory-bound decode lets each phase scale on its own hardware, but only heavy long-input traffic repays the cost.",
      minutes: 9,
      goals: [
        "Explain why prefill and decode interfere on one node",
        "Trace the KV cache handoff between engines",
        "See why each phase needs different parallelism",
        "Check the three gates for disaggregation",
        "Understand dynamic xPyD serving with Dynamo"
      ],
      steps: [
        {
          kind: "Concept",
          title: "Prefill and decode pull in different directions",
          body: [
            "Prefill is compute-bound. It processes the whole input in parallel, fills the KV cache and sets time to first token. Decode is memory-bound. It generates one token per forward pass and sets tokens per second. Both are useful, but they want different amounts of compute and bandwidth.",
            "On a shared node, heavy traffic lets the phases interfere. Large prefill batches delay decode steps, and growing decode batches compete for the same memory. Disaggregation puts them on different engines, GPUs or nodes so each phase can be tuned and scaled independently."
          ],
          points: [
            "Prefill is compute-bound and sets TTFT",
            "Decode is memory-bound and sets TPS",
            "Shared nodes let the two phases slow each other down"
          ],
          callout: {
            tone: "insight",
            title: "Not a free win",
            text: "Disaggregation adds a KV transfer between machines. Use it only when the traffic shape justifies that extra hop."
          },
          scene: {
            kind: "compare",
            left: {
              title: "Prefill engine",
              tone: "peach",
              items: [
                "Compute-bound",
                "Runs the whole prompt in parallel",
                "Builds the KV cache and sets TTFT"
              ]
            },
            right: {
              title: "Decode engine",
              tone: "sky",
              items: [
                "Memory-bound",
                "Generates one token per pass",
                "Reads the KV cache and sets TPS"
              ]
            },
            caption: "Two phases, two bottlenecks. Disaggregation gives each one its own hardware."
          }
        },
        {
          kind: "Mechanism",
          title: "The KV handoff",
          body: [
            "The prefill engine processes the input, creates the KV cache and emits the first token. It then transfers the KV cache over the interconnect to a decode engine, which generates every later token. The transfer is the new cost that disaggregation adds.",
            "Conditional disaggregation handles real traffic better. Each request goes to a decode engine first. If it is short enough or already cached, the decode engine prefills it locally. Otherwise it forwards the request to a prefill engine. This avoids paying a cross-node hop for easy requests."
          ],
          points: [
            "Prefill builds KV cache and emits token one",
            "The cache moves over the interconnect to decode",
            "Conditional routing prefills short or cached requests locally"
          ],
          scene: {
            kind: "flow",
            packet: "KV cache",
            nodes: [
              { label: "Request", sub: "Prompt and parameters", tone: "sky" },
              { label: "Prefill GPU", sub: "Compute KV cache, first token", tone: "peach" },
              { label: "KV transfer", sub: "Move cache over interconnect", tone: "yellow" },
              { label: "Decode GPU", sub: "Read cache, emit tokens", tone: "sage" },
              { label: "Stream", sub: "Tokens reach the user", tone: "mint" }
            ],
            caption: "Prefill pays the compute once. Decode streams the rest from the transferred cache."
          }
        },
        {
          kind: "Tradeoff",
          title: "Tune each side separately",
          body: [
            "Separate engines can choose their own tensor parallelism. Compute-bound prefill needs less TP per request, while memory-bound decode benefits from spreading KV cache and weights across more GPUs. A single deployment cannot make that tradeoff differently for each phase.",
            "Separate pools can also scale independently. When inputs grow longer, add prefill capacity. When outputs grow longer or concurrency rises, add decode capacity. The goal is to keep neither pool idle nor overloaded, which requires live monitoring and a router that understands both queues."
          ],
          points: [
            "Prefill can use lower TP than decode",
            "Scale prefill and decode pools independently",
            "Watch both queues; a balanced split at one moment can drift"
          ],
          scene: {
            kind: "compare",
            left: {
              title: "Prefill pool",
              tone: "peach",
              items: [
                "Compute-bound · favors FLOPS",
                "Needs less TP per request",
                "Scale with input length and arrival rate"
              ]
            },
            right: {
              title: "Decode pool",
              tone: "sage",
              items: [
                "Memory-bound · favors bandwidth and KV room",
                "Often uses more TP per request",
                "Scale with output length and concurrency"
              ]
            },
            caption: "Each engine gets the GPU layout and replica count that fit its bottleneck."
          }
        },
        {
          kind: "Practice",
          title: "When does disaggregation pay?",
          body: [
            "Use disaggregation only when all three gates hold. First, traffic must be heavy: roughly 100M–1B tokens per day, depending on model size. Second, the model should have at least 100B parameters. Third, traffic should be prefill-heavy with long inputs.",
            "Miss any gate and the added hardware or KV transfer is likely wasted. Without prefill-heavy load, simple horizontal replicas are often better. A textbook case is a frontier model in a code editor, receiving many large and varied code contexts."
          ],
          points: [
            "Traffic gate: about 100M–1B tokens per day",
            "Model gate: at least 100B parameters",
            "Workload gate: long, prefill-heavy inputs"
          ],
          callout: {
            tone: "warning",
            title: "Check all three gates",
            text: "Disaggregation adds GPUs, a transfer path and operational complexity. A missed gate turns that overhead into idle hardware."
          },
          scene: {
            kind: "stats",
            stats: [
              { value: "100M–1B", label: "Tokens per day", sub: "Heavy sustained traffic", tone: "peach" },
              { value: "≥100B", label: "Model parameters", sub: "Large enough to split phases", tone: "sky" },
              { value: "Long", label: "Prefill-heavy inputs", sub: "Many large contexts", tone: "sage" }
            ],
            caption: "All three gates should hold at once. If one fails, start with replicas instead."
          }
        },
        {
          kind: "Recap",
          title: "Dynamic 5P3D with Dynamo",
          body: [
            "NVIDIA Dynamo adds a prefill queue, conditional routing based on input length after prefix cache and queue size, and efficient NIXL KV transfer. A transpose kernel handles blocks when prefill and decode use different TP layouts. Engine counts can change at runtime.",
            "Real deployments use xPyD layouts such as 5P3D: five prefill engines and three decode engines. Watch for two new bottlenecks, a growing prefill queue and KV exhaustion on decode. Fix them with queue thresholds, runtime rebalancing, KV quantization and offloading."
          ],
          points: [
            "xPyD means P prefill engines and D decode engines",
            "Dynamo can add or remove engines at runtime",
            "Watch the prefill queue and decode KV exhaustion"
          ],
          callout: {
            tone: "tip",
            title: "Start conditional",
            text: "Send requests to decode first. Let only the long or uncached ones cross to prefill, and use prefix caching to keep that share low."
          },
          scene: {
            kind: "flow",
            packet: "request",
            nodes: [
              { label: "Router", sub: "Check cached prefix and length", tone: "sky" },
              { label: "Prefill queue", sub: "5 prefill engines", tone: "peach" },
              { label: "NIXL transfer", sub: "Move KV blocks", tone: "yellow" },
              { label: "Decode pool", sub: "3 decode engines", tone: "sage" },
              { label: "Stream", sub: "Tokens to the client", tone: "mint" }
            ],
            caption: "A 5P3D layout. Dynamo can shift the ratio as traffic changes."
          }
        }
      ]
    }
  ]
};

export default chapter;
