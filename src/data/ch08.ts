import type { Chapter } from '../types';

const chapter: Chapter = {
  id: 'reference',
  number: '08',
  title: 'Glossary & Reading',
  icon: 'book-open',
  blurb: 'The book’s key terms in plain language, plus a curated path through the papers, docs and books in Appendix B.',
  lessons: [
    {
      id: 'inference-glossary',
      title: 'Inference Glossary',
      summary: 'A working dictionary of the terms you will meet across the stack, grouped so you can revise one layer at a time.',
      minutes: 9,
      goals: [
        'Define the token generation loop and its phases',
        'Name the main model building blocks',
        'Read GPU specs and roofline terms correctly',
        'Distinguish the core optimization techniques',
        'Explain production reliability terms',
      ],
      steps: [
        {
          kind: 'Concept',
          title: 'Tokens, prefill and decode',
          body: [
            'Everything in LLM serving starts with tokens. A **tokenizer** maps text to token IDs. The model reads those IDs, produces logits and samples the next token. **Autoregressive** generation repeats that step until a stop condition.',
            'Serving splits the loop in two. **Prefill** processes the input in parallel and builds the KV cache. **Decode** emits one token at a time and updates that cache. The split explains why TTFT and per-user TPS behave differently.',
          ],
          points: ['Tokens are the unit of text, cost and speed.', 'Prefill builds the cache; decode extends it.', 'TTFT comes from prefill; per-user TPS comes from decode.'],
          scene: {
            kind: 'tokens',
            tokens: [
              { text: 'Inference', tone: 'peach', note: '1 token' },
              { text: ' engineering', tone: 'yellow', note: '1 token' },
              { text: ' serves', tone: 'sage', note: '1 token' },
              { text: ' models', tone: 'sky', note: '1 token' },
              { text: ' fast', tone: 'lilac', note: '1 token' },
            ],
            note: 'A subword tokenizer splits text into common chunks. Rare words may take several tokens.',
            caption: 'Token count drives cost, context length and generation time.',
          },
          table: {
            head: ['Term', 'Working definition'],
            rows: [
              ['Token', 'A number that represents a chunk of text, image or audio.'],
              ['Tokenizer', 'The mapping from strings to token IDs. Not a neural network.'],
              ['Prefill', 'Parallel pass over the input that builds the KV cache.'],
              ['Decode', 'Sequential loop that emits one token per forward pass.'],
              ['KV cache', 'Stored key and value vectors for every previous token.'],
            ],
          },
        },
        {
          kind: 'Concept',
          title: 'Model building blocks',
          body: [
            'A transformer block combines **attention**, a **feed-forward network** and **normalization**. Attention relates tokens to each other; the feed-forward layers hold most of the weights. **Mixture of Experts** replaces one large feed-forward matrix with many small experts and a router.',
            'Image and video models add different pieces. A **diffusion transformer** denoises a latent representation step by step. A **VAE** converts between pixels and latents. **Context parallelism** splits a long sequence across GPUs when attention no longer fits on one device.',
          ],
          points: ['Attention mixes information between tokens.', 'Feed-forward layers hold most weights.', 'Diffusion models denoise latents; a VAE maps them to pixels.'],
          scene: {
            kind: 'pillars',
            center: 'Transformer block',
            satellites: [
              { label: 'Attention', sub: 'tokens exchange information', tone: 'peach' },
              { label: 'Feed-forward', sub: 'most of the weights', tone: 'yellow' },
              { label: 'Normalization', sub: 'keeps values stable', tone: 'sky' },
              { label: 'Residual path', sub: 'carries information forward', tone: 'sage' },
            ],
            caption: 'Most decoder-only LLMs are a deep stack of these blocks.',
          },
          table: {
            head: ['Term', 'Working definition'],
            rows: [
              ['Attention', 'Mechanism that relates each token to other tokens with Q, K and V.'],
              ['Mixture of Experts', 'Sparse layers where a router activates a few experts per token.'],
              ['Diffusion transformer', 'Denoising model that works on latent patches and whole images.'],
              ['VAE', 'Encoder and decoder that map between pixel space and latent space.'],
              ['Context parallelism', 'Splits attention context across GPUs; weights are copied.'],
            ],
          },
        },
        {
          kind: 'Concept',
          title: 'Hardware and performance',
          body: [
            'A GPU has two limits that matter: **compute** in FLOPS and **memory bandwidth** in bytes per second. **VRAM capacity** decides what fits. Bandwidth decides how fast weights stream during decode. Compute decides how fast matrix math runs during prefill.',
            '**Arithmetic intensity** compares operations to bytes moved. Divide it by the GPU’s **ops:byte ratio** to see which roof limits a kernel. The **roofline model** draws both limits on one chart. **MIG** splits one physical GPU into isolated slices.',
          ],
          points: ['Capacity: does it fit?', 'Bandwidth: how fast do weights stream?', 'Compute: how fast does matrix math run?'],
          scene: {
            kind: 'roofline',
            ridge: 0.52,
            points: [
              { label: 'Decode', x: 0.2, y: 0.32, tone: 'sky' },
              { label: 'Prefill', x: 0.82, y: 0.84, tone: 'peach' },
              { label: 'Attention', x: 0.42, y: 0.56, tone: 'yellow' },
            ],
            caption: 'Kernels under the diagonal are memory-bound. Kernels under the flat roof are compute-bound.',
          },
          table: {
            head: ['Term', 'Working definition'],
            rows: [
              ['VRAM', 'High-bandwidth memory attached to a GPU. Holds weights, KV cache and buffers.'],
              ['Memory bandwidth', 'Bytes per second the GPU can read or write, measured in GB/s or TB/s.'],
              ['Ops:byte ratio', 'A GPU’s compute speed divided by its memory bandwidth.'],
              ['Roofline model', 'Chart that shows whether a kernel is limited by bandwidth or compute.'],
              ['MIG', 'Multi-Instance GPU: hardware split of one GPU into up to seven slices.'],
            ],
          },
        },
        {
          kind: 'Mechanism',
          title: 'Optimization terms',
          body: [
            '**Quantization** lowers number precision to save memory and increase throughput. **Speculative decoding** uses a draft model or head to propose tokens that the target model checks in one pass. **Prefix caching** stores KV state so requests with the same start skip repeated prefill.',
            '**Tensor parallelism** splits each layer’s tensors across GPUs and uses an all-reduce. **Expert parallelism** places whole MoE experts on different GPUs. **Disaggregation** separates prefill and decode onto independently scaled pools.',
          ],
          points: ['Quantization and caching remove work.', 'Speculation spends spare compute to emit more tokens per pass.', 'Parallelism splits a model; disaggregation splits serving phases.'],
          scene: {
            kind: 'compare',
            left: { title: 'Save work', tone: 'sage', items: ['Quantization: fewer bits', 'Prefix caching: reuse KV', 'Speculation: verify drafts'] },
            right: { title: 'Add hardware', tone: 'peach', items: ['Tensor parallelism: split tensors', 'Expert parallelism: split experts', 'Disaggregation: split prefill and decode'] },
            caption: 'Every technique either removes work or spreads it across more resources.',
          },
          table: {
            head: ['Term', 'Working definition'],
            rows: [
              ['Quantization', 'Storing weights or activations in lower precision such as FP8 or INT4.'],
              ['Speculative decoding', 'A draft proposes tokens that the target validates in one forward pass.'],
              ['Prefix caching', 'Reuses KV cache for requests that begin with the same token sequence.'],
              ['Tensor parallelism', 'Splits tensors within every layer across GPUs, with an all-reduce each layer.'],
              ['Expert parallelism', 'Places each MoE expert wholly on a GPU and routes tokens to them.'],
              ['Disaggregation', 'Runs prefill and decode on separate engines, GPUs or nodes.'],
            ],
          },
        },
        {
          kind: 'Recap',
          title: 'Production terms',
          body: [
            'A **cold start** is the delay before a new replica can answer: GPU procurement, image load, weight load and engine startup. **Continuous batching** swaps requests in and out at token boundaries. **Autoscaling** changes replica count with traffic or utilization while protecting the latency target.',
            '**Cache-aware routing** sends requests with matching prefixes to the replica that already holds their KV state. Deployments use **canary** or **blue-green** releases to avoid downtime. **Observability** ties latency, errors, utilization and queues into one picture.',
          ],
          points: ['Cold starts grow from four separate stages.', 'Routing should understand cache locality, not only request count.', 'Canary releases limit blast radius; observability explains spikes.'],
          scene: {
            kind: 'memory',
            blocks: [
              { label: 'GPU', value: 'procure + boot', span: 1.2, tone: 'yellow' },
              { label: 'Image', value: 'pull layers', span: 1, tone: 'sky' },
              { label: 'Weights', value: 'load tensors', span: 2, tone: 'peach' },
              { label: 'Engine', value: 'compile or warm up', span: 1.8, tone: 'sage' },
              { label: 'Serving', value: 'first token', span: 1, tone: 'lilac' },
            ],
            total: 'cold start',
            caption: 'Shrink any stage to bring the first response sooner.',
          },
          table: {
            head: ['Term', 'Working definition'],
            rows: [
              ['Cold start', 'Time from scaling a replica up to its first successful response.'],
              ['Continuous batching', 'Scheduler swaps requests at token boundaries as batch slots free up.'],
              ['Cache-aware routing', 'Sends a request to a replica that already has its prefix or LoRA.'],
              ['Blue-green', 'Two full environments; cut traffic over and keep the old one for rollback.'],
              ['Canary', 'Send a small traffic share to a new version, monitor, then ramp up.'],
              ['Observability', 'Metrics, logs and traces that show whether the service is healthy.'],
            ],
          },
        },
      ],
    },
    {
      id: 'recommended-reading',
      title: 'Recommended Reading',
      summary: 'Where to go after this course: the highest-value books, papers, documentation and blogs from the book’s Appendix B.',
      minutes: 6,
      goals: [
        'Pick a starting set of books',
        'Follow the core architecture papers',
        'Find the main developer tools and docs',
        'Go deeper on GPU infrastructure and reliability',
        'Choose evaluation and optimization research',
      ],
      steps: [
        {
          kind: 'Concept',
          title: 'Three books and a blog',
          body: [
            'If you want another book, start with one of three. **AI Engineering** gives the breadth of the field. **Build a Large Language Model (From Scratch)** explains LLM architecture by building one. **AI Systems Performance Engineering** focuses on performance with GPUs, CUDA and PyTorch.',
            'The book also points to the **Baseten blog** for current work. AI moves quickly, so papers and documentation often beat printed books for anything that shipped in the last year. Read with a question in hand and test the idea on a small model.',
          ],
          points: ['AI Engineering: breadth of the field.', 'Build a Large Language Model: architecture from first principles.', 'AI Systems Performance Engineering: GPU performance depth.'],
          scene: {
            kind: 'stack',
            layers: [
              { label: 'AI Engineering', sub: 'breadth across the AI stack', tone: 'sky' },
              { label: 'Build a Large Language Model', sub: 'architecture by implementation', tone: 'yellow' },
              { label: 'AI Systems Performance Engineering', sub: 'GPU, CUDA and PyTorch performance', tone: 'peach' },
              { label: 'Baseten blog', sub: 'current practice and research', tone: 'sage' },
            ],
            caption: 'Start broad, then go deep on architecture or performance.',
          },
          table: {
            head: ['Book', 'Best for'],
            rows: [
              ['AI Engineering — Chip Huyen', 'The full landscape of building with foundation models.'],
              ['Build a Large Language Model (From Scratch) — Sebastian Raschka', 'Understanding transformer architecture step by step.'],
              ['AI Systems Performance Engineering — Chris Fregly', 'Optimizing training and inference workloads.'],
            ],
          },
        },
        {
          kind: 'Concept',
          title: 'Architecture papers',
          body: [
            'Read **Attention Is All You Need** first. Then follow attention optimization with the **FlashAttention** series and long-context work such as **Mamba**, **Longformer** and **RoFormer**. For serving, the Llama 3 paper shows what a large production model family looks like.',
            'For generative media, start with **Denoising Diffusion Probabilistic Models**, then **DiT**, **SDXL** and **Video Diffusion Models**. For vision-language and embeddings, read **CLIP**, **BLIP-2**, **Visual Instruction Tuning**, **Sentence-BERT** and **Matryoshka Representation Learning**.',
          ],
          points: ['Core sequence: Transformer → attention variants → long context.', 'Media sequence: DDPM → DiT → SDXL → video diffusion.', 'Multimodal sequence: CLIP → BLIP-2 → visual instruction tuning.'],
          scene: {
            kind: 'timeline',
            items: [
              { label: 'Transformer', sub: '2017 · attention', tone: 'sky' },
              { label: 'CLIP & DDPM', sub: '2020 · multimodal + diffusion', tone: 'yellow' },
              { label: 'FlashAttention', sub: '2022 · IO-aware attention', tone: 'peach' },
              { label: 'Mamba & SDXL', sub: '2023 · long context + images', tone: 'sage' },
              { label: 'Llama 3', sub: '2024 · production model family', tone: 'lilac' },
            ],
            caption: 'A reading order from the original transformer to modern production systems.',
          },
        },
        {
          kind: 'Practice',
          title: 'Developer tools and docs',
          body: [
            'Read the official documentation for the tools you actually run. **vLLM**, **SGLang** and **TensorRT-LLM** cover most production LLM serving. **ComfyUI** is the common workflow tool for image pipelines. **LMCache** and **Dynamo** show where KV caching and orchestration are heading.',
            'For kernels, go to the source: the **CUDA C++ Programming Guide**, **cuBLAS**, **CUTLASS**, **CuTe**, **DeepGEMM** and **FlashInfer**. You do not need to write kernels to be a strong inference engineer, but reading them explains why one GPU is faster than another.',
          ],
          points: ['Learn the engine you deploy: vLLM, SGLang or TensorRT-LLM.', 'Read CUDA docs when kernel choices affect latency.', 'Follow LMCache, Dynamo and FlashInfer for new serving ideas.'],
          scene: {
            kind: 'pillars',
            center: 'Hands-on toolkit',
            satellites: [
              { label: 'Engines', sub: 'vLLM · SGLang · TensorRT-LLM', tone: 'peach' },
              { label: 'Kernels', sub: 'CUDA · CUTLASS · DeepGEMM', tone: 'yellow' },
              { label: 'Media', sub: 'Diffusers · ComfyUI', tone: 'sky' },
              { label: 'Orchestration', sub: 'Dynamo · LMCache', tone: 'sage' },
            ],
            caption: 'Pick one tool from each group and read its docs end to end.',
          },
        },
        {
          kind: 'Concept',
          title: 'GPU infrastructure and reliability',
          body: [
            'Read the **NVIDIA H100 and Blackwell architecture briefs** for primary-source hardware detail. **Programming Massively Parallel Processors** teaches CUDA properly. **Designing Data-Intensive Applications** gives the systems background that inference platforms build on.',
            'For operations, read the **Kubernetes documentation**, **Site Reliability Engineering** and the **NVIDIA Dynamo** docs. The goal is not to memorize products. It is to understand scheduling, failure, capacity and observability well enough to reason about a cluster.',
          ],
          points: ['Architecture briefs are the source of truth for GPU specs.', 'Kubernetes and SRE explain how replicas stay healthy at scale.', 'Dynamo docs show how prefill and decode pools are orchestrated.'],
          scene: {
            kind: 'compare',
            left: { title: 'Understand the machine', tone: 'yellow', items: ['NVIDIA architecture briefs', 'Programming Massively Parallel Processors', 'CUDA performance guides'] },
            right: { title: 'Run it reliably', tone: 'sage', items: ['Kubernetes docs', 'Site Reliability Engineering', 'NVIDIA Dynamo docs'] },
            caption: 'Hardware depth and operations depth are both part of production inference.',
          },
        },
        {
          kind: 'Recap',
          title: 'Optimization and evaluation research',
          body: [
            'For optimization, read **PagedAttention**, **Speculative Decoding**, **Ring Attention**, **SageAttention**, **SmoothQuant**, **SparseGPT**, **TeaCache** and the **Megatron-LM** parallelism work. Each one maps to a technique in this course.',
            'For evaluation, use **MMLU**, **SWE-bench**, **HumanEval**, **GSM8K**, **MTEB**, **Humanity’s Last Exam** and **ARC-AGI**. Add **Evals for AI Engineers** when it is available. Benchmarks shortlist; your own evals decide.',
          ],
          points: ['Link each paper to the technique it introduced.', 'Use public benchmarks to shortlist, never as your only gate.', 'Keep a personal reading queue tied to current bottlenecks.'],
          scene: {
            kind: 'quadrant',
            xLabel: 'Deployment maturity',
            yLabel: 'Research depth',
            points: [
              { label: 'SmoothQuant', x: 0.52, y: 0.82, tone: 'peach' },
              { label: 'PagedAttention', x: 0.72, y: 0.76, tone: 'yellow' },
              { label: 'Speculative decoding', x: 0.8, y: 0.62, tone: 'sky' },
              { label: 'Ring attention', x: 0.38, y: 0.9, tone: 'lilac' },
              { label: 'MMLU / SWE-bench', x: 0.28, y: 0.34, tone: 'sage' },
            ],
            caption: 'Read the research behind the bottleneck in front of you, not everything at once.',
          },
        },
      ],
    },
  ],
};

export default chapter;
