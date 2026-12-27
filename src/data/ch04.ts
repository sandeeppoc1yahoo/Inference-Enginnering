import type { Chapter } from '../types';

const chapter: Chapter = {
  id: 'software',
  number: '04',
  title: 'Software',
  icon: 'layers',
  blurb: 'The stack that turns GPU hardware into fast model serving, from CUDA kernels to vLLM, SGLang, TensorRT-LLM and NVIDIA Dynamo.',
  lessons: [
    {
      id: 'cuda-and-kernels',
      title: 'CUDA & Kernels',
      summary: 'How NVIDIA CUDA exposes the GPU, why kernel choice matters and how kernel fusion removes wasted memory traffic.',
      minutes: 8,
      goals: [
        'Place CUDA in the inference software stack',
        'Explain what a CUDA kernel does',
        'Name the libraries behind common model operations',
        'See why a kernel is tuned to one GPU architecture',
        'Explain how kernel fusion cuts memory round trips',
      ],
      steps: [
        {
          kind: 'Concept',
          title: 'The software stack above the silicon',
          body: [
            'GPU hardware changes slowly. The software above it moves fast, and new model architectures often need day-zero support from nightly builds. NVIDIA owns CUDA and Dynamo. Hugging Face publishes models and libraries. The Linux Foundation stewards PyTorch and vLLM. LMSYS Org builds SGLang.',
            'Think of the stack as four rising levels: CUDA at the bottom, then deep learning frameworks, then inference engines, then distributed orchestrators such as Dynamo. Each level hides the one below it. An inference engineer chooses how deep to go for the control and speed a workload needs.',
          ],
          points: [
            'Hardware moves slowly; model support moves in weeks or days',
            'CUDA is the base layer for NVIDIA GPU programs',
            'Engines and orchestrators sit on top of frameworks',
          ],
          callout: {
            tone: 'insight',
            title: 'Why the stack matters',
            text: 'Most inference performance work happens in the middle and upper layers. CUDA matters when a model operation has no fast kernel yet.',
          },
          scene: {
            kind: 'stack',
            layers: [
              { label: 'Orchestration', sub: 'NVIDIA Dynamo: routing, scaling, disaggregation', tone: 'peach' },
              { label: 'Inference engines', sub: 'vLLM · SGLang · TensorRT-LLM', tone: 'yellow' },
              { label: 'Frameworks & libraries', sub: 'PyTorch · Transformers · Diffusers', tone: 'sage' },
              { label: 'CUDA & kernels', sub: 'cuBLAS · cuDNN · CUTLASS · FlashInfer', tone: 'sky' },
              { label: 'GPU hardware', sub: 'SMs · Tensor Cores · HBM · NVLink', tone: 'ink' },
            ],
            caption: 'Each layer hides the layer below it. Dynamo can manage several engines at once.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'What CUDA actually is',
          body: [
            'CUDA is NVIDIA’s proprietary platform and programming model for parallel GPU work. It is not a language. Most CUDA programs are written in C++ and compiled by nvcc into code for both the CPU and the GPU. Its main parts are kernels, CUDA graphs, the driver and the runtime.',
            'A kernel is a function that runs across many GPU threads at once. To double every value in an array, a CPU loop visits each element in order. A CUDA kernel starts thousands of threads, and each thread doubles its own element in parallel. This shift from algorithms to implementations is the heart of kernel engineering.',
          ],
          points: [
            'CUDA programs are usually C++ compiled with nvcc',
            'A kernel runs one function across many threads in parallel',
            'CUDA graphs replay repeated workflows as a graph of operations',
          ],
          callout: {
            tone: 'tip',
            title: 'A kernel is not a model',
            text: 'One model forward pass calls many kernels: matrix multiplies, activations, normalization, attention and sampling.',
          },
          scene: {
            kind: 'compare',
            left: {
              title: 'CPU loop',
              items: ['One worker visits each element', 'Doubles values in order', 'Simple to write, slow at scale'],
              tone: 'yellow',
            },
            right: {
              title: 'CUDA kernel',
              items: ['Thousands of threads launch together', 'Each thread doubles one element', 'Built for data-parallel work'],
              tone: 'peach',
            },
            caption: 'The result is the same. The execution model is completely different.',
          },
        },
        {
          kind: 'Concept',
          title: 'The kernel libraries behind every layer',
          body: [
            'Inference code rarely writes every kernel from scratch. BLAS, a standard from 1970s Fortran, defines linear algebra operations. cuBLAS implements it for CUDA, and cuDNN supplies neural network primitives. GEMM, general matrix-matrix multiplication, is the key operation inside every linear layer.',
            'Higher-level libraries add tuned building blocks. CUTLASS provides templates for high-performance kernels, and FlashAttention 3 uses it. CuTe adds tiled tensor abstractions. FlashInfer supplies optimized attention and fused sampling kernels. DeepGEMM adds fast FP8 GEMM kernels for Hopper GPUs.',
          ],
          points: [
            'cuBLAS and cuDNN cover standard linear algebra and neural network operations',
            'GEMM powers the linear layers that hold most model weights',
            'CUTLASS, CuTe, FlashInfer and DeepGEMM provide specialised kernels',
          ],
          scene: {
            kind: 'pillars',
            center: 'CUDA kernels',
            satellites: [
              { label: 'cuBLAS', sub: 'GEMM and linear algebra', tone: 'peach' },
              { label: 'cuDNN', sub: 'Neural network primitives', tone: 'yellow' },
              { label: 'CUTLASS', sub: 'Templates for tuned kernels', tone: 'sage' },
              { label: 'FlashInfer', sub: 'Attention and sampling', tone: 'sky' },
              { label: 'DeepGEMM', sub: 'FP8 GEMM on Hopper', tone: 'lilac' },
            ],
            caption: 'Most inference operations call one of these libraries before a custom kernel is ever needed.',
          },
        },
        {
          kind: 'Tradeoff',
          title: 'A fast kernel is tied to its GPU',
          body: [
            'Kernel performance depends on details such as memory bandwidth, Tensor Core count and data layout. An H100 kernel may not exploit the larger B200. A B200 kernel may not run well on Hopper. This is why day-zero models often wait for tuned kernels before they reach top speed.',
            'DeepGEMM shows both sides of the tradeoff. Its faster FP8 GEMM kernels plug into a model step and can raise performance on Hopper. But a GPU upgrade can break compatibility. Kernel choice is therefore a maintenance decision, not only a benchmark score.',
          ],
          points: [
            'Kernel speed depends on the exact GPU architecture',
            'A tuned Hopper kernel may leave Blackwell performance unused',
            'Plugging in a faster kernel adds a compatibility risk',
          ],
          callout: {
            tone: 'warning',
            title: 'Upgrade testing',
            text: 'Re-benchmark custom and plugin kernels whenever you change GPU type, CUDA version or engine version.',
          },
          scene: {
            kind: 'compare',
            left: {
              title: 'Tuned for Hopper',
              items: ['Uses H100 memory and Tensor Core traits', 'DeepGEMM FP8 path fits well', 'May underuse a B200'],
              tone: 'yellow',
            },
            right: {
              title: 'Tuned for Blackwell',
              items: ['Uses new Tensor Cores and formats', 'May not run well on Hopper', 'Needs a separate kernel path'],
              tone: 'peach',
            },
            caption: 'The same model can need different kernels on each GPU generation.',
          },
        },
        {
          kind: 'Recap',
          title: 'Fusion removes memory round trips',
          body: [
            'Two back-to-back kernels waste a trip through memory. Take the array [1, 2, 3]. Kernel one multiplies by 2 and writes [2, 4, 6]. Kernel two reads that array, multiplies by 3 and writes [6, 12, 18]. Each intermediate value crosses the slow memory interface.',
            'Fuse both steps into one kernel that multiplies by 6. The GPU reads [1, 2, 3] once and writes [6, 12, 18] once. The common pattern is to fuse matmul, bias add and activation. Compilers fuse simple cases automatically. Complex kernels such as FlashAttention are handwritten and plugged in.',
          ],
          points: [
            'Every extra kernel adds a read and a write through memory',
            'Fusion keeps intermediate values on chip',
            'Compilers fuse simple chains; hard kernels are handwritten',
          ],
          callout: {
            tone: 'insight',
            title: 'Remember the rule',
            text: 'Fewer memory round trips usually means faster inference, even when the total arithmetic is unchanged.',
          },
          scene: {
            kind: 'compare',
            left: {
              title: 'Two kernels: 4 memory trips',
              items: ['Read [1,2,3] → multiply by 2 → write', 'Read [2,4,6] → multiply by 3 → write', 'Intermediate array uses bandwidth'],
              tone: 'rose',
            },
            right: {
              title: 'One fused kernel: 2 trips',
              items: ['Read [1,2,3] → multiply by 6 → write', 'No intermediate array leaves the chip', 'Same math, less memory traffic'],
              tone: 'sage',
            },
            caption: 'Fusion trades extra kernel complexity for fewer slow memory accesses.',
          },
        },
      ],
    },
    {
      id: 'frameworks-and-formats',
      title: 'Frameworks & File Formats',
      summary: 'Where PyTorch fits, what compilation can fuse, and how safetensors, ONNX, ONNX Runtime and TensorRT fit into production.',
      minutes: 8,
      goals: [
        'Describe PyTorch as the centre of model development',
        'Explain what torch.compile can and cannot optimise',
        'Compare safetensors and ONNX files',
        'Choose between ONNX Runtime and TensorRT',
        'Move a model from reference code to a serving path',
      ],
      steps: [
        {
          kind: 'Concept',
          title: 'PyTorch is the centre of gravity',
          body: [
            'PyTorch began at Meta and now lives under the Linux Foundation. It is the industry standard for training and inference. Developers describe tensor operations in Python, run them on CPUs or GPUs, and drop in custom CUDA kernels when needed. Its autograd system computes gradients for training.',
            'For inference, PyTorch offers a familiar place to load weights, check outputs and prototype optimisations. It also acts as the common starting point for export. Most inference engines accept PyTorch checkpoints or Hugging Face model folders, then rebuild the execution path for fast serving.',
          ],
          points: [
            'PyTorch is the standard framework for training and inference',
            'Autograd serves training; inference only needs the forward pass',
            'Custom CUDA kernels can be called from Python',
          ],
          scene: {
            kind: 'pillars',
            center: 'PyTorch',
            satellites: [
              { label: 'Tensor ops', sub: 'Python API for CPU and GPU', tone: 'peach' },
              { label: 'Autograd', sub: 'Gradients for training', tone: 'yellow' },
              { label: 'Custom kernels', sub: 'Plugin CUDA operations', tone: 'sage' },
              { label: 'Model hub', sub: 'Weights, configs and exports', tone: 'sky' },
            ],
            caption: 'PyTorch is both a working framework and the starting point for production export.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'What torch.compile can and cannot fuse',
          body: [
            'torch.compile targets a specific GPU and performs automatic kernel selection and fusion. It is useful for long chains of lightweight kernels and for rare architectures that no inference engine supports yet. Some unusual Python features may need to be rewritten before compilation succeeds.',
            'Its limit matters for large language models. It cannot fuse plugin kernels such as FlashAttention, DeepGEMM or custom kernels into its graph. LLM inference already depends on those plugins, so torch.compile helps less there. That gap is why engines such as vLLM and TensorRT-LLM exist.',
          ],
          points: [
            'torch.compile fuses simple kernel chains for a target GPU',
            'It cannot fuse plugin kernels such as FlashAttention or DeepGEMM',
            'LLM serving usually gains more from a dedicated engine',
          ],
          callout: {
            tone: 'warning',
            title: 'Compilation is not free',
            text: 'Compiling a graph takes time. Cache the compiled artifact and rebuild it when the GPU or software version changes.',
          },
          scene: {
            kind: 'compare',
            left: {
              title: 'Fuses well',
              items: ['Long chains of small elementwise kernels', 'Rare architectures without engine support', 'Simple PyTorch operations'],
              tone: 'sage',
            },
            right: {
              title: 'Needs another path',
              items: ['Plugin kernels like FlashAttention', 'Custom kernels like DeepGEMM', 'Unusual Python that blocks capture'],
              tone: 'rose',
            },
            caption: 'Automatic compilation handles simple graphs. Modern LLM speed depends on handwritten kernels.',
          },
        },
        {
          kind: 'Concept',
          title: 'Safetensors and ONNX store different things',
          body: [
            'A safetensors file stores only tensor data. It does not carry executable code, so loading it is safe. Memory mapping lets a loader read tensors without allocating the whole file at once. Large models split hundreds of gigabytes across many safetensors files, and it is now the dominant weight format.',
            'ONNX stores weights together with an execution graph. That makes a model portable across runtimes. Exporting from PyTorch is similar to compilation: it works when every data type and operation is supported, but it can fail on unusual pieces such as DeepSeek V3’s attention. Modern pipelines often skip ONNX and load safetensors directly into an engine.',
          ],
          points: [
            'safetensors holds tensor data only and is safe to load',
            'ONNX holds weights plus a portable execution graph',
            'ONNX export can fail on unsupported operations',
          ],
          scene: {
            kind: 'compare',
            left: {
              title: 'safetensors',
              items: ['Tensor data only, no executable code', 'Memory-mapped loading', 'Splits large models across files'],
              tone: 'peach',
            },
            right: {
              title: 'ONNX',
              items: ['Weights plus an execution graph', 'Portable across runtimes', 'Export can drop unsupported operations'],
              tone: 'sky',
            },
            caption: 'safetensors carries weights. ONNX carries weights and a graph.',
          },
        },
        {
          kind: 'Tradeoff',
          title: 'ONNX Runtime or TensorRT?',
          body: [
            'ONNX Runtime is an open runtime from the Linux Foundation. It runs ONNX graphs on several kinds of GPU and is a reasonable portable target. TensorRT is NVIDIA’s proprietary optimiser with some open parts. It offers deep NVIDIA-specific tuning and integrates with PyTorch through Torch-TensorRT, but it runs only on NVIDIA hardware.',
            'Modern LLM practice often goes straight from PyTorch weights to engines such as vLLM or TensorRT-LLM. TensorRT still shines for image and video runtimes, where its tuned kernels and black-box optimisations reach high performance with less custom kernel work.',
          ],
          points: [
            'ONNX Runtime is open, portable and multi-vendor',
            'TensorRT is NVIDIA-only with deeper NVIDIA tuning',
            'Engines can load PyTorch weights without an ONNX stop',
          ],
          scene: {
            kind: 'flow',
            nodes: [
              { label: 'PyTorch model', sub: 'Weights + config', tone: 'peach' },
              { label: 'ONNX export', sub: 'Graph + weights', tone: 'yellow' },
              { label: 'ONNX Runtime', sub: 'Open, multi-GPU', tone: 'sage' },
              { label: 'TensorRT', sub: 'NVIDIA tuned', tone: 'sky' },
            ],
            caption: 'ONNX is one fork. Many production LLM paths now go from PyTorch directly to an inference engine.',
          },
        },
        {
          kind: 'Recap',
          title: 'Reference code is not a serving stack',
          body: [
            'Transformers and Diffusers are Hugging Face’s PyTorch reference implementations. They are excellent for learning, notebooks, experiments and local runs. Their config.json files are essential, and their download tools are used everywhere. But they are not built for large-scale production throughput.',
            'For production, compile PyTorch yourself or move to an engine. Use the reference implementation to confirm model behaviour, then load the same weights into a serving engine. Check config.json, tokenizer files and any custom code before you switch. Finally, compare outputs and latency against the reference.',
          ],
          points: [
            'Transformers and Diffusers are reference code, not serving engines',
            'Keep config.json and tokenizer files with the weights',
            'Benchmark the serving path against the reference output',
          ],
          callout: {
            tone: 'tip',
            title: 'Practical rule',
            text: 'Prototype with reference libraries. Serve with an engine. Compare both outputs before launch.',
          },
          scene: {
            kind: 'timeline',
            items: [
              { label: 'Prototype', sub: 'Transformers or Diffusers', tone: 'yellow' },
              { label: 'Check outputs', sub: 'Quality baseline', tone: 'sage' },
              { label: 'Compile or convert', sub: 'Engine or torch.compile', tone: 'sky' },
              { label: 'Serve', sub: 'Benchmark latency and throughput', tone: 'peach' },
            ],
            caption: 'A model moves from readable reference code to a tuned serving path.',
          },
        },
      ],
    },
    {
      id: 'engines-dynamo-and-benchmarks',
      title: 'Engines, Dynamo & Benchmarks',
      summary: 'Compare vLLM, SGLang and TensorRT-LLM, see where Dynamo orchestrates them, and measure performance with fair benchmarks and profilers.',
      minutes: 9,
      goals: [
        'List the shared features of inference engines',
        'Compare vLLM and SGLang',
        'Choose TensorRT-LLM for maximum NVIDIA performance',
        'Explain what NVIDIA Dynamo adds at scale',
        'Benchmark and profile inference in a fair, repeatable way',
      ],
      steps: [
        {
          kind: 'Concept',
          title: 'Why inference engines exist',
          body: [
            'An inference engine takes model weights and turns them into a serving system. Engine authors implement the techniques from this course once and expose them through configuration. vLLM, SGLang and TensorRT-LLM all support continuous batching, quantization, speculative decoding, prefix caching, parallelism and disaggregation.',
            'They also share a practical goal: strong performance out of the box without writing a custom server. The differences are in hardware support, model coverage, ease of use and maximum tuned speed. Choose based on the model, GPU and team, not on a single headline benchmark.',
          ],
          points: [
            'Engines package batching, caching, quantization and parallelism',
            'All three major open engines support the core optimisation set',
            'Pick by model support, hardware, ease and tuning depth',
          ],
          scene: {
            kind: 'pillars',
            center: 'Inference engine',
            satellites: [
              { label: 'Batching', sub: 'Continuous request scheduling', tone: 'peach' },
              { label: 'Caching', sub: 'Reusable prompt prefixes', tone: 'yellow' },
              { label: 'Quantization', sub: 'Smaller weights and cache', tone: 'sage' },
              { label: 'Speculation', sub: 'More tokens per pass', tone: 'sky' },
              { label: 'Parallelism', sub: 'Split models across GPUs', tone: 'lilac' },
            ],
            caption: 'The engine turns research techniques into configuration flags and scheduling logic.',
          },
        },
        {
          kind: 'Compare',
          title: 'vLLM and SGLang',
          body: [
            'vLLM began at UC Berkeley in summer 2023 and now sits under the PyTorch Project at the Linux Foundation. It has the largest market share and the broadest support: NVIDIA, AMD, Intel GPUs, Google TPUs and almost every open model from day zero. vLLM Omni adds image, audio and video.',
            'SGLang started in December 2023. It pairs a fast backend with a flexible frontend language for component-level customisation. It is strong on DeepSeek, Qwen, Kimi and Z AI models, and xAI uses it as its engine of choice. SGLang Diffusion handles image and video pipelines through a pipeline abstraction.',
          ],
          points: [
            'vLLM leads in breadth of hardware and model support',
            'SGLang offers deep customisation and strong MoE performance',
            'Both are open source and support day-zero models',
          ],
          table: {
            head: ['Engine', 'Start', 'Start command', 'Strong fit'],
            rows: [
              ['vLLM', 'Summer 2023', 'vllm serve', 'Broad models, many GPU types, omni models'],
              ['SGLang', 'December 2023', 'sglang.launch_server', 'Large MoE, image and video, customisation'],
            ],
          },
          scene: {
            kind: 'compare',
            left: {
              title: 'vLLM',
              items: ['Broadest hardware and model support', 'Easy to run; pip and Docker images', 'vLLM Omni for images, audio, video'],
              tone: 'peach',
            },
            right: {
              title: 'SGLang',
              items: ['Fast backend plus flexible frontend language', 'Strong for DeepSeek, Qwen and Kimi MoE', 'SGLang Diffusion for image and video'],
              tone: 'sky',
            },
            caption: 'Both are strong defaults. Use vLLM for breadth and SGLang for custom pipelines or large MoE.',
          },
        },
        {
          kind: 'Tradeoff',
          title: 'TensorRT-LLM: fastest, hardest',
          body: [
            'TensorRT-LLM is NVIDIA’s open-source engine. Version 0.x was a TensorRT plugin. Version 1.x, released in summer 2025, is a standalone PyTorch package without TensorRT. It exposes NVIDIA-written kernels, including closed-source ones, with deep support for Hopper, Blackwell and NVFP4.',
            'It runs with trtllm-serve and a config.yaml, and is best installed through NVIDIA Docker containers. It offers token-level in-flight batching, quantization, speculation, prefix caching, chunked prefill and disaggregation. The payoff is top performance on supported models. The cost is a harder setup and fewer supported models.',
          ],
          points: [
            'TensorRT-LLM reaches the highest tuned speed on NVIDIA GPUs',
            'Version 1.x is standalone and runs with trtllm-serve',
            'It is harder to install and supports fewer models',
          ],
          callout: {
            tone: 'tip',
            title: 'When to choose it',
            text: 'Use TensorRT-LLM for well-supported models on Hopper or newer GPUs when the team can invest in tuning.',
          },
          scene: {
            kind: 'quadrant',
            xLabel: 'Ease of use',
            yLabel: 'Peak performance',
            points: [
              { label: 'vLLM', x: 0.84, y: 0.62, tone: 'peach' },
              { label: 'SGLang', x: 0.72, y: 0.76, tone: 'sky' },
              { label: 'TensorRT-LLM', x: 0.24, y: 0.95, tone: 'sage' },
            ],
            caption: 'TensorRT-LLM trades ease for peak NVIDIA performance. vLLM and SGLang sit closer to the easy side.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'Dynamo orchestrates across engines',
          body: [
            'NVIDIA Dynamo was announced at GTC in March 2025. It works above vLLM, SGLang and TensorRT-LLM rather than replacing them. It adds prefix-aware routing and KV cache reuse, prefill and decode disaggregation with independent scaling, and multi-node parallelism that usually uses expert parallelism.',
            'An SLA planner scales prefill and decode workers from TTFT and TPS targets. Dynamo targets foundation models and high-traffic services. For a small deployment, it adds complexity without much gain. Start with an engine directly, then add Dynamo when one engine or one node is no longer enough.',
          ],
          points: [
            'Dynamo sits above all three major inference engines',
            'It adds cache-aware routing, disaggregation and multi-node scaling',
            'It is built for large services, not small single-node deployments',
          ],
          scene: {
            kind: 'flow',
            nodes: [
              { label: 'Requests', sub: 'Chat, agents, batch', tone: 'yellow' },
              { label: 'Dynamo', sub: 'Route by prefix and load', tone: 'peach' },
              { label: 'Prefill pool', sub: 'Long inputs, first token', tone: 'sky' },
              { label: 'Decode pool', sub: 'Stream the rest', tone: 'sage' },
            ],
            packet: 'KV cache',
            caption: 'Dynamo routes work, moves KV cache between pools and scales each pool on its own.',
          },
        },
        {
          kind: 'Recap',
          title: 'Benchmark, profile, repeat',
          body: [
            'The best benchmark is shadow traffic copied from production. If you simulate load, match input and output lengths, request volume, jitter, prompt content and sampling settings. Tools include SGLang Genai-bench, NVIDIA GenAI-Perf, Locust and evaluation datasets such as MMLU and SWE-bench.',
            'Start with a baseline, repeat each run and change one variable at a time. Test optimisations alone and together because they can interfere; speculative decoding, for example, loses value at large batch sizes. A benchmark shows a slow P90 TTFT. Profilers show why: PyTorch Profiler for steps, Nsight Systems for multi-GPU traces, Nsight Compute for one kernel.',
          ],
          points: [
            'Replay real traffic shapes and prompt content',
            'Change one variable and test optimisation interactions',
            'Use profilers to explain the latency a benchmark exposes',
          ],
          callout: {
            tone: 'warning',
            title: 'Do not trust one run',
            text: 'Scores move between runs. Repeat the test and treat small differences as noise until the profiler confirms a cause.',
          },
          scene: {
            kind: 'flow',
            nodes: [
              { label: 'Baseline', sub: 'Known P50 and P90', tone: 'yellow' },
              { label: 'Replay traffic', sub: 'Real lengths and prompts', tone: 'peach' },
              { label: 'Change one knob', sub: 'Engine or kernel setting', tone: 'sage' },
              { label: 'Profile', sub: 'Find the hot kernel', tone: 'sky' },
              { label: 'Repeat', sub: 'Keep only proven wins', tone: 'lilac' },
            ],
            loop: true,
            caption: 'Benchmarking measures the result. Profiling explains the cause. The loop keeps only real gains.',
          },
        },
      ],
    },
  ],
};

export default chapter;
