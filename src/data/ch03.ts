import type { Chapter } from '../types';

const chapter: Chapter = {
  id: 'hardware',
  number: '03',
  title: 'Hardware',
  icon: 'circuit',
  blurb: 'The GPU is a throughput machine. Learn how compute, memory, interconnects, and form factors decide what an inference deployment can do.',
  lessons: [
    {
      id: 'inside-a-gpu',
      title: 'Inside a GPU',
      summary: 'See how a GPU turns one instruction into thousands of parallel operations, and why compute and memory bandwidth set two different limits.',
      minutes: 8,
      goals: [
        'Explain why a GPU is a throughput machine',
        'Identify SMs, CUDA cores, Tensor Cores, and SFUs',
        'Read dense FLOPS and precision claims correctly',
        'Describe the GPU memory and cache hierarchy',
        'Balance VRAM capacity, bandwidth, and KV-cache headroom',
      ],
      steps: [
        {
          kind: 'Concept',
          title: 'A throughput machine',
          body: [
            'A CPU is built to finish one thread quickly. A GPU is built to move many pieces of data through the same operation at the same time. It trades low latency per thread for high total throughput, which is exactly what neural-network inference needs.',
            'AI workloads are mostly vector and matrix multiplication. A GPU runs tens to hundreds of thousands of threads together, so a large matrix operation becomes a grid of small, independent jobs. The whole chip is designed to keep those parallel units busy.',
          ],
          points: [
            'CPUs optimize single-thread latency; GPUs optimize aggregate throughput',
            'Inference is dominated by vector and matrix math',
            'Thousands of threads hide memory and instruction delays',
          ],
          callout: {
            tone: 'insight',
            title: 'One instruction, many lanes',
            text: 'The same multiply-add instruction runs across many data elements at once. This is SIMD-style parallelism, scaled up to the whole chip.',
          },
          scene: {
            kind: 'flow',
            nodes: [
              { label: 'One instruction', sub: 'multiply-add', tone: 'peach' },
              { label: 'Many threads', sub: 'tens of thousands', tone: 'yellow' },
              { label: 'Many results', sub: 'one parallel wave', tone: 'sage' },
            ],
            packet: 'same op, many lanes',
            caption: 'A GPU applies one operation to many data elements in parallel.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'SMs, cores, and specialized units',
          body: [
            'The GPU is divided into Streaming Multiprocessors, or SMs. Each SM contains cores and schedulers that keep warps of threads moving. More SMs generally mean more parallel work, but the mix of units inside each SM also matters.',
            'CUDA cores handle scalar math. Tensor Cores handle matrix multiply and accumulate, the heart of deep learning. Special Function Units speed up operations such as sine, cosine, and logarithm, which matter for softmax and other nonlinear steps.',
          ],
          points: [
            'An SM is the GPU block that schedules and runs thread groups',
            'Tensor Cores run MMA: D = A × B + C',
            'SFUs accelerate transcendental math used in softmax',
          ],
          scene: {
            kind: 'pillars',
            center: 'Streaming Multiprocessor',
            satellites: [
              { label: 'CUDA cores', sub: 'scalar math', tone: 'peach' },
              { label: 'Tensor Cores', sub: 'matrix multiply-add', tone: 'yellow' },
              { label: 'SFUs', sub: 'sin, cos, log', tone: 'sky' },
              { label: 'Schedulers', sub: 'keep warps busy', tone: 'sage' },
            ],
            caption: 'Each SM mixes general cores, matrix engines, special-function units, and schedulers.',
          },
        },
        {
          kind: 'Tradeoff',
          title: 'FLOPS, precision, and sparsity',
          body: [
            'Compute is sold in FLOPS, usually listed as Tensor Core performance. A GPU can execute more operations per second at lower precision. Moving from FP16 to FP8 roughly doubles peak FLOPS, so always compare cards at the same number format.',
            'Vendors also quote sparse FLOPS. Sparse Tensor Core numbers assume 2:4 structured sparsity, where half the values are zero. That can double the headline number, but real inference models are dense by default and do not get that bonus for free.',
          ],
          points: [
            'Compare GPUs at the same precision, such as dense FP16 or dense FP8',
            'Halving precision usually doubles peak FLOPS',
            'Sparse FLOPS assume 2:4 sparsity and are not the default inference case',
          ],
          callout: {
            tone: 'warning',
            title: 'Read the footnote',
            text: 'A big FLOPS number with an asterisk may be sparse or low precision. Check the dense format your model will actually use.',
          },
          scene: {
            kind: 'bars',
            bars: [
              { label: 'H100 · FP16 dense', value: 989, display: '989 TFLOPS', tone: 'peach' },
              { label: 'H100 · FP8 dense', value: 1979, display: '1,979 TFLOPS', tone: 'yellow' },
              { label: 'B200 · FP8 dense', value: 5000, display: '~5 PFLOPS', tone: 'sky' },
            ],
            caption: 'Lower precision unlocks more Tensor Core throughput; compare dense numbers at the same format.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'Memory lives on a pyramid',
          body: [
            'Model weights and the KV cache sit in high-bandwidth memory, or HBM. It is large and fast, but much slower than on-chip SRAM. Small caches close to the compute units hold reused data so the Tensor Cores do not wait on HBM for every read.',
            'An H100 has 256 KB of L1 and shared memory per SM and 50 MB of L2 across the chip. L0 is a tiny per-Tensor-Core instruction cache. The hierarchy works because small, fast memory is scarce, while HBM is large enough to hold the model.',
          ],
          points: [
            'HBM stores weights, activations, and the KV cache',
            'L1 and shared memory are local to an SM; L2 is shared by the whole GPU',
            'H100: 256 KB L1 per SM, 50 MB L2 total',
          ],
          scene: {
            kind: 'stack',
            layers: [
              { label: 'Registers', sub: 'fastest · per thread', tone: 'rose' },
              { label: 'L0 / L1 + shared memory', sub: 'per Tensor Core or SM', tone: 'peach' },
              { label: 'L2 cache', sub: '50 MB on H100 · shared by all SMs', tone: 'yellow' },
              { label: 'HBM3 / HBM3e / HBM4', sub: 'largest capacity · highest latency', tone: 'sky' },
            ],
            caption: 'Capacity grows and speed drops as data moves farther from the compute units.',
          },
        },
        {
          kind: 'Recap',
          title: 'Fit the model, then feed it',
          body: [
            'Start with capacity: the weights must fit in VRAM, and the book recommends at least 50 percent headroom for the KV cache. Long context, large batches, and video need much more. If weights do not fit, the job fails with an out-of-memory error.',
            'Then check bandwidth. LLM decode reads the weights again for each token, so memory bandwidth sets low-to-medium-batch token speed. Prefill and image or video generation are compute-heavy instead. Choose a card for the bottleneck you actually have.',
          ],
          points: [
            'Keep weights plus at least 50% headroom for KV cache in VRAM',
            'Bandwidth-bound decode favors HBM bandwidth, such as H200 over H100',
            'Compute-bound prefill and media generation favor higher FLOPS',
          ],
          callout: {
            tone: 'tip',
            title: 'Old weights are still fast',
            text: 'A quantized 70B model can fit on one modern GPU with room for cache. Capacity gains often beat raw FLOPS gains in real deployments.',
          },
          scene: {
            kind: 'memory',
            blocks: [
              { label: 'Weights', value: 'must fit', span: 2, tone: 'peach' },
              { label: 'KV cache headroom', value: '≥50%', span: 2, tone: 'yellow' },
              { label: 'Activations + workspace', value: 'runtime', span: 1, tone: 'sage' },
            ],
            total: 'H100 · 80 GB HBM3',
            caption: 'An 80 GB H100 is not 80 GB for weights: plan around the KV cache and workspace too.',
          },
        },
      ],
    },
    {
      id: 'gpu-generations',
      title: 'Reading GPU Generations',
      summary: 'Decode NVIDIA GPU names and compare Lovelace, Hopper, Blackwell, and Rubin by memory, bandwidth, precision support, and maturity.',
      minutes: 8,
      goals: [
        'Read NVIDIA architecture and model names',
        'Place Lovelace, Hopper, Blackwell, and Rubin on a timeline',
        'Compare H100 and H200 for compute and decode',
        'Explain what Blackwell and Rubin add',
        'Pick a generation by workload and maturity',
      ],
      steps: [
        {
          kind: 'Concept',
          title: 'How to read a GPU name',
          body: [
            'An NVIDIA data-center GPU name carries two main facts. The letter points to the architecture, named after a scientist. The number points to the model tier, where a larger number generally means a larger, more powerful, and more expensive chip.',
            'The full name also includes a form factor or variant, such as PCIe or SXM. It matters because the same GPU can have different memory bandwidth and power limits. Two H100s are not identical if one is a PCIe card and the other is an SXM module.',
          ],
          points: [
            'The letter family names the architecture, such as H for Hopper or B for Blackwell',
            'Larger model numbers generally mean more compute, memory, and cost',
            'Check the form factor: PCIe, SXM, and MIG variants differ',
          ],
          scene: {
            kind: 'tokens',
            tokens: [
              { text: 'H', tone: 'peach', note: 'Hopper architecture' },
              { text: '100', tone: 'yellow', note: 'model tier' },
              { text: 'SXM', tone: 'sage', note: 'module form factor' },
              { text: '80 GB', tone: 'sky', note: 'HBM3 capacity' },
            ],
            note: 'H100 SXM: 80 GB, 3.35 TB/s, 1,979 dense FP8 TFLOPS.',
            caption: 'A GPU name combines architecture, tier, form factor, and memory size.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'From Lovelace to Rubin',
          body: [
            'NVIDIA names architectures after scientists and releases them about every one to two years. Lovelace arrived with L4 and L40. Hopper launched in March 2022 with H100 and added H200 later. Blackwell followed in November 2024 with B200 and B300.',
            'Rubin is scheduled for 2026 and brings HBM4. Feynman is planned for 2028. New architecture support takes around a year to mature in inference engines, so the newest chip is not always the fastest choice on day one.',
          ],
          points: [
            'Lovelace and Hopper remain common; Turing and Ampere are mostly legacy',
            'Blackwell is the current top tier for LLMs and demanding media',
            'Wait for real benchmarks before choosing a brand-new architecture',
          ],
          scene: {
            kind: 'timeline',
            items: [
              { label: 'Lovelace', sub: '2022 · L4, L40', tone: 'peach' },
              { label: 'Hopper', sub: '2022–23 · H100, H200', tone: 'yellow' },
              { label: 'Blackwell', sub: '2024–25 · B200, B300', tone: 'sage' },
              { label: 'Rubin', sub: '2026 · HBM4', tone: 'sky' },
              { label: 'Feynman', sub: 'planned 2028', tone: 'lilac' },
            ],
            caption: 'Architectures arrive roughly every one to two years; inference software needs time to catch up.',
          },
        },
        {
          kind: 'Tradeoff',
          title: 'Hopper: H100 and H200',
          body: [
            'Hopper was the first NVIDIA data-center architecture with FP8 Tensor Cores. It added fourth-generation Tensor Cores, more SMs, asynchronous data transfer, thread block clusters, and distributed shared memory. FlashAttention 3 was written to exploit these features.',
            'H100 has 80 GB of HBM3 at 3.35 TB/s. H200 keeps the same FP8 compute but raises memory to 141 GB and bandwidth to 4.8 TB/s. For decode-heavy LLM serving at low to medium batch size, that extra bandwidth is often the reason to pick H200.',
          ],
          points: [
            'H100: 80 GB, 3.35 TB/s, 1,979 dense FP8 TFLOPS',
            'H200: 141 GB, 4.8 TB/s, same FP8 compute as H100',
            'Hopper has mature kernels and fits many production workloads',
          ],
          callout: {
            tone: 'insight',
            title: 'Compute is tied, bandwidth is not',
            text: 'Prefill and media need FLOPS, so H100 and H200 are close. Decode needs bytes per second, so H200 wins.',
          },
          scene: {
            kind: 'compare',
            left: {
              title: 'H100',
              tone: 'peach',
              items: ['80 GB HBM3', '3.35 TB/s bandwidth', '1,979 dense FP8 TFLOPS', 'The workhorse for mature deployments'],
            },
            right: {
              title: 'H200',
              tone: 'sage',
              items: ['141 GB HBM3e', '4.8 TB/s bandwidth', 'Same FP8 compute as H100', 'Stronger for bandwidth-bound decode'],
            },
            caption: 'H200 trades a memory and bandwidth upgrade for the same compute as H100.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'Blackwell raises the ceiling',
          body: [
            'Blackwell arrived in November 2024 with B200, followed by B300. B200 has 192 GB of memory at up to 8 TB/s and about 5 petaFLOPS of dense FP8 compute. B300 raises memory to 288 GB while keeping the same approximate compute ceiling and an up-to-8 TB/s bandwidth class.',
            'Blackwell adds FP4 and microscaling formats called MXFP8, MXFP4, and NVFP4. These formats keep more model quality at very low precision. It also extends Hopper async pipelines, which FlashAttention 4 uses. B200 and B300 are the current gold standard for large LLMs and video generation.',
          ],
          points: [
            'B200: 192 GB, up to 8 TB/s, ~5 PFLOPS dense FP8',
            'B300: 288 GB for larger models and longer context',
            'FP4 and microscaling formats help low-precision inference keep quality',
          ],
          scene: {
            kind: 'stats',
            stats: [
              { value: '192 GB', label: 'B200 memory', sub: 'up to 8 TB/s HBM3e', tone: 'sage' },
              { value: '288 GB', label: 'B300 memory', sub: 'same ~5 PFLOPS class', tone: 'sky' },
              { value: 'FP4', label: 'new precision tier', sub: 'MXFP8 · MXFP4 · NVFP4', tone: 'yellow' },
              { value: 'FA4', label: 'optimized attention', sub: 'tiled async pipelines', tone: 'peach' },
            ],
            caption: 'Blackwell pairs bigger memory and bandwidth with lower-precision compute and new attention kernels.',
          },
        },
        {
          kind: 'Recap',
          title: 'Choose the right generation',
          body: [
            'Lovelace is not one product. L4 is cheap and useful for small embedding and vision models. L40 has 48 GB but no NVLink, and a fractional H100 MIG often gives more compute and bandwidth for similar memory. Do not treat all cards in a generation as good inference choices.',
            'Rubin will add HBM4 for bandwidth-bound decode and a separate Rubin CPX chip for compute-bound prefill in rack-scale systems. Vera replaces Grace as the paired Arm CPU. Grace and Vera matter because NVLink-C2C offers up to 900 GB/s bidirectional CPU-GPU bandwidth, useful when offloading KV cache or LoRA weights.',
          ],
          points: [
            'L4 fits small vision and embedding work; L40 is usually beaten by H100 MIG',
            'Rubin adds HBM4 and a dedicated CPX chip for prefill-heavy work',
            'Grace/Vera CPUs help when KV cache or adapters spill into host memory',
          ],
          callout: {
            tone: 'warning',
            title: 'Newest is not automatically best',
            text: 'A new GPU needs supported kernels and a working engine. Check software support before you commit a production fleet.',
          },
          scene: {
            kind: 'quadrant',
            xLabel: 'Bandwidth for decode',
            yLabel: 'Compute for prefill',
            points: [
              { label: 'L4', x: 0.12, y: 0.1, tone: 'peach' },
              { label: 'L40', x: 0.26, y: 0.2, tone: 'yellow' },
              { label: 'H100', x: 0.58, y: 0.6, tone: 'sage' },
              { label: 'H200', x: 0.75, y: 0.62, tone: 'sky' },
              { label: 'B200', x: 0.92, y: 0.92, tone: 'lilac' },
            ],
            caption: 'Pick by the bottleneck: bandwidth-heavy decode sits right, compute-heavy prefill sits high.',
          },
        },
      ],
    },
    {
      id: 'instances-mig-and-edge',
      title: 'Instances, MIG, and the Edge',
      summary: 'Move from a single GPU to real instances, interconnects, MIG partitions, alternative accelerators, and local inference on desktops and phones.',
      minutes: 9,
      goals: [
        'List every part of a GPU cloud instance',
        'Map NVLink, NVSwitch, InfiniBand, and rack-scale systems',
        'Explain how MIG splits one GPU into seven slices',
        'Compare NVIDIA with alternative accelerators',
        'Decide between desktop, mobile, and cloud inference',
      ],
      steps: [
        {
          kind: 'Concept',
          title: 'An instance is more than a GPU',
          body: [
            'A cloud GPU instance is a virtual machine with GPUs, host CPUs, host RAM, storage, and networking. Every part can bottleneck or fail. A model that fits on the GPU may still stall on slow storage, a weak CPU, or a congested network link.',
            'The GPU form factor matters too. An A100 comes as a PCIe card or an SXM module, and the SXM version offers about five percent more memory bandwidth. Check the exact instance shape, not just the GPU model name.',
          ],
          points: [
            'An instance includes GPUs plus host CPU, RAM, disk, and network',
            'A bottleneck outside the GPU still hurts end-to-end latency',
            'SXM modules can offer more bandwidth than PCIe cards',
          ],
          scene: {
            kind: 'pillars',
            center: 'GPU cloud instance',
            satellites: [
              { label: 'GPUs', sub: 'compute + VRAM', tone: 'peach' },
              { label: 'Host CPU + RAM', sub: 'scheduling + offload', tone: 'yellow' },
              { label: 'Storage', sub: 'image + weights', tone: 'sage' },
              { label: 'Network', sub: 'requests + KV transfer', tone: 'sky' },
              { label: 'Interconnect', sub: 'GPU-to-GPU fabric', tone: 'lilac' },
            ],
            caption: 'A fast GPU in a slow instance still gives a slow service.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'Inside and across a node',
          body: [
            'A standard GPU node holds eight GPUs. Inside the node, NVLink connects GPUs directly, at up to 900 GB/s on Hopper and 1,800 GB/s on Blackwell. NVSwitch provides all-to-all coordination over NVLink so every GPU can talk to every other GPU.',
            'Across nodes, NVIDIA uses InfiniBand, with up to 400 Gb/s per network card. Standard Ethernet tops out near 100 Gb/s. Cloud providers do not always offer the same fabric with every GPU, so verify the interconnect before you plan multi-node inference.',
          ],
          points: [
            'Eight GPUs per standard node is the common building block',
            'NVLink and NVSwitch give fast all-to-all inside a node',
            'InfiniBand reaches up to 400 Gb/s per NIC between nodes',
          ],
          scene: {
            kind: 'flow',
            nodes: [
              { label: '8 GPUs', sub: 'one standard node', tone: 'peach' },
              { label: 'NVLink + NVSwitch', sub: '900–1,800 GB/s', tone: 'yellow' },
              { label: 'InfiniBand', sub: 'up to 400 Gb/s per NIC', tone: 'sky' },
              { label: 'NVL72 rack', sub: '72 GPUs + 36 Grace CPUs', tone: 'sage' },
            ],
            packet: 'KV cache',
            caption: 'Bandwidth falls as communication moves from inside a node to between nodes to a full rack.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'MIG: seven slices from one GPU',
          body: [
            'Multi-Instance GPU, or MIG, divides a data-center GPU in hardware into as many as seven isolated instances. Each slice gets its own share of compute, memory, storage, and network. It is supported on A100, H100, H200, and B200.',
            'The GPU does not have a clean power-of-two number of SMs, so seven slices are the maximum and some SMs stay idle. On an H100 with three slices, each slice gets about 3/7 of the compute and up to 40 GB of memory. Small models such as 3B Orpheus TTS fit well on MIG.',
          ],
          points: [
            'MIG provides hardware isolation, not just software time-sharing',
            'Up to seven slices exist; leftover SMs remain unused',
            'Three H100 slices give about 3/7 compute and up to 40 GB memory',
          ],
          callout: {
            tone: 'tip',
            title: 'Right-size small models',
            text: 'A 3B TTS model may run more efficiently on two MIG instances than on one whole H100.',
          },
          scene: {
            kind: 'memory',
            blocks: [
              { label: 'MIG 1', value: 'isolated', tone: 'peach' },
              { label: 'MIG 2', value: 'isolated', tone: 'yellow' },
              { label: 'MIG 3', value: 'isolated', tone: 'sage' },
              { label: 'MIG 4', value: 'isolated', tone: 'sky' },
              { label: 'MIG 5–7', value: 'up to 7', tone: 'lilac' },
            ],
            total: 'one H100 · seven hardware slices',
            caption: 'MIG cuts a large GPU into isolated slices for small models and separate tenants.',
          },
        },
        {
          kind: 'Tradeoff',
          title: 'The challenger map',
          body: [
            'NVIDIA is not the only accelerator option. AMD MI350 has its own software stack. AWS offers Inferentia for inference and Trainium for training. Google has TPUs. Cerebras WSE-3 and Groq LPU chase memory bandwidth, while Furiosa and Qualcomm focus on power efficiency.',
            'Each challenger has a reason to exist, but all face the same three hurdles: rebuilding software without CUDA, manufacturing complex chips, and distributing enough installed capacity. A benchmark win matters only if your model runs well on the software stack today.',
          ],
          points: [
            'Cerebras and Groq compete on memory bandwidth',
            'Furiosa, Qualcomm, and SambaNova target power or large-memory niches',
            'The CUDA ecosystem and installed capacity remain major barriers',
          ],
          scene: {
            kind: 'compare',
            left: {
              title: 'NVIDIA today',
              tone: 'sage',
              items: ['Deep CUDA and kernel support', 'NVLink and NVSwitch scale-up', 'Widest engine and model coverage'],
            },
            right: {
              title: 'Challenger edges',
              tone: 'sky',
              items: ['Cerebras / Groq: bandwidth', 'Furiosa / Qualcomm: efficiency', 'AWS / Google: platform integration'],
            },
            caption: 'Alternative chips win on a specific axis; they still have to solve software and supply.',
          },
        },
        {
          kind: 'Recap',
          title: 'Desktop, mobile, or cloud?',
          body: [
            'Local inference removes the network hop, saves tens to hundreds of milliseconds, works offline, keeps data private, and avoids developer GPU bills. The cost is weaker hardware, limited cooling, fragmented software support, and battery drain. Ollama and llama.cpp run quantized models on desktops; ComfyUI leads image pipelines; WebLLM runs in a browser.',
            'Desktops split into speed and capacity. An RTX 5090 has 32 GB at 1,792 GB/s for about $5,000. An Apple M3 Ultra has 512 GB unified memory at 819 GB/s for about $10,000. Phones are the largest on-device segment, but struggle above 1–2B parameters; speech transcription, synthesis, and translation fit well. Expect a hybrid future.',
          ],
          points: [
            'Edge inference wins on latency, privacy, offline use, and cost',
            'RTX 5090 favors bandwidth; M3 Ultra favors unified memory capacity',
            'Phones fit speech and small models; heavy tasks still go to the cloud',
          ],
          callout: {
            tone: 'insight',
            title: 'Hybrid is the practical default',
            text: 'Run quick, private tasks on-device and send heavy or long-context work to cloud GPUs.',
          },
          scene: {
            kind: 'compare',
            left: {
              title: 'Desktop',
              tone: 'yellow',
              items: ['RTX 5090: 32 GB, 1,792 GB/s', 'M3 Ultra: 512 GB unified memory', 'Ollama, llama.cpp, ComfyUI, WebLLM'],
            },
            right: {
              title: 'Phone',
              tone: 'sky',
              items: ['Largest on-device segment', 'Comfortable at 1–2B parameters', 'Speech, translation, small assistants'],
            },
            caption: 'Desktops trade memory for speed; phones trade scale for privacy and zero network latency.',
          },
        },
      ],
    },
  ],
};

export default chapter;
