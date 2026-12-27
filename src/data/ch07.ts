import type { Chapter } from '../types';

const chapter: Chapter = {
  id: 'production',
  number: '07',
  title: 'Production',
  icon: 'rocket',
  blurb: 'Turn an optimized model into a reliable service: containers, autoscaling, routing, multi-cloud capacity, testing, cost and client code.',
  lessons: [
    {
      id: 'containers-and-dependencies',
      title: 'Containers & Dependencies',
      summary: 'Package a model, its engine and every dependency into a reproducible image that starts the same way on every GPU worker.',
      minutes: 8,
      goals: [
        'Explain why inference services ship as containers',
        'Describe how image layers and the runtime layer work',
        'Pin the complete GPU and Python dependency chain',
        'Choose between turnkey NIMs and a custom base image',
        'Recap the path to a reproducible inference image',
      ],
      steps: [
        {
          kind: 'Concept',
          title: 'Why package an inference service',
          body: [
            'An inference service is more than model weights. It needs exact versions of CUDA, Python packages, the inference engine and system tools. A **container** packs all of this into one image, so the same build runs on your laptop and in production.',
            'Images are built from a **Dockerfile** and stored in a registry. Docker Hub does for images what Hugging Face does for weights. A running container is isolated, shares the Linux kernel and stays lightweight. This makes the image portable across workers.',
          ],
          points: [
            'An image is the executable package; a container is a running instance',
            'A Dockerfile records the build steps; a registry stores and distributes the image',
            'Containers share the host kernel, so they add little overhead',
          ],
          callout: {
            tone: 'insight',
            title: 'One artifact, many machines',
            text: 'Containers end the “it works on my machine” problem. If the image passed tests, the production worker runs the same software stack.',
          },
          scene: {
            kind: 'compare',
            left: {
              title: 'Loose dependencies',
              tone: 'rose',
              items: ['Different CUDA and driver versions', 'Unpinned Python packages', 'Works on one machine only'],
            },
            right: {
              title: 'Pinned container image',
              tone: 'sage',
              items: ['Tested CUDA and engine stack', 'Exact package versions', 'Same build on every worker'],
            },
            caption: 'A container freezes the whole serving stack, not only the model weights.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'How image layers stack',
          body: [
            'Images are built in layers. A **base image** holds the operating system or a preconfigured stack such as vLLM or SGLang. Extra layers add dependencies, application code and configuration. The container layer is thin and writable at runtime; its changes disappear when the container stops.',
            'Start from an official engine image when you can. It already contains a tested CUDA stack. Build from scratch only when you need tighter control over the software in the image. Most teams do not need that extra work.',
          ],
          points: [
            'Base image: OS or a ready engine stack',
            'Added layers: dependencies, code and configuration',
            'Runtime layer: temporary writes, discarded when the container stops',
          ],
          callout: {
            tone: 'tip',
            title: 'Start from a trusted base',
            text: 'Official vLLM, SGLang or TensorRT-LLM images save days of CUDA debugging and give you a known-good starting point.',
          },
          scene: {
            kind: 'stack',
            layers: [
              { label: 'Base image', sub: 'Linux, CUDA, cuDNN, driver libraries', tone: 'peach' },
              { label: 'Engine layer', sub: 'vLLM, SGLang or TensorRT-LLM', tone: 'yellow' },
              { label: 'App layer', sub: 'Your server code and configuration', tone: 'sage' },
              { label: 'Container layer', sub: 'Writable at runtime; discarded on stop', tone: 'sky' },
            ],
            caption: 'Each layer adds one concern. Only the thin top layer changes while the container runs.',
          },
        },
        {
          kind: 'Practice',
          title: 'Pin the whole dependency chain',
          body: [
            'Long dependency chains break easily. Pin the CUDA toolkit, driver and cuDNN versions. Pin `torch`, `transformers` and `diffusers`. Pin the engine version and system packages such as `ffmpeg` for audio and video. Each mismatch can break a kernel or waste a day of debugging.',
            'Exact pins make every build resolve the same way. Tools such as `uv`, `poetry` or `pip` show conflicts at build time, not during a live incident. Day-zero model support often needs pre-release builds that you rebuild when stable releases arrive.',
          ],
          points: [
            'Pin CUDA, cuDNN and Python packages together',
            'Pin the engine version and system packages such as ffmpeg',
            'Replace pre-release builds with stable releases when they arrive',
          ],
          callout: {
            tone: 'warning',
            title: 'An unpinned build is a new build',
            text: 'One floating package version can pull a different kernel or CUDA library. The service may pass tests today and fail on the next replica start.',
          },
          scene: {
            kind: 'flow',
            packet: 'pinned build',
            nodes: [
              { label: 'CUDA + driver', sub: 'Toolkit, cuDNN', tone: 'peach' },
              { label: 'PyTorch', sub: 'torch, transformers', tone: 'yellow' },
              { label: 'Engine', sub: 'vLLM / SGLang / TRT-LLM', tone: 'sage' },
              { label: 'System libs', sub: 'ffmpeg, image libs', tone: 'sky' },
              { label: 'Your code', sub: 'Server and config', tone: 'lilac' },
            ],
            caption: 'A reproducible image pins every link in the serving chain.',
          },
        },
        {
          kind: 'Tradeoff',
          title: 'NIMs: turnkey or custom',
          body: [
            '**NVIDIA Inference Microservices (NIMs)** are prebuilt containers for popular open models. A multi-LLM NIM serves a model family across one supported GPU architecture. An LLM-specific NIM is tuned for one model and one GPU configuration.',
            'Use a NIM as a starting point, a reference architecture or a turnkey service. Choose a less opinionated base image when you need maximum control over kernels or custom code. Start simple, then customize only where it pays.',
          ],
          points: [
            'Multi-LLM NIM: one model family on one supported GPU architecture',
            'LLM-specific NIM: one model tuned for one GPU setup',
            'Custom base image: most control, most setup work',
          ],
          callout: {
            tone: 'tip',
            title: 'Choose by needed control',
            text: 'Use a NIM to launch quickly or to learn a good configuration. Build on a plain engine image when custom kernels are part of your advantage.',
          },
          scene: {
            kind: 'compare',
            left: {
              title: 'Turnkey NIM',
              tone: 'peach',
              items: ['Prebuilt and optimized', 'Fast path to a first deployment', 'Less room for custom kernels'],
            },
            right: {
              title: 'Custom base image',
              tone: 'sage',
              items: ['Full control of the stack', 'You own every upgrade', 'More engineering work'],
            },
            caption: 'NIMs trade some control for speed. A custom image trades setup time for flexibility.',
          },
        },
        {
          kind: 'Recap',
          title: 'A reproducible build, end to end',
          body: [
            'A reproducible image is the first production building block. Start from a tested base, pin every layer, keep the image lean enough to pull quickly and test the exact artifact you will deploy. It is a small investment that prevents many production surprises.',
            'Store it in a registry close to your GPU pool. When a replica starts, the image is only one of four cold-start stages. If the image is slow to pull, every new replica starts late. The next lessons show how to make those stages faster.',
          ],
          points: [
            'Start from a tested base image',
            'Pin dependencies and keep the image lean',
            'Test the exact image that goes to the registry and the GPU worker',
          ],
          callout: {
            tone: 'tip',
            title: 'Practical rule',
            text: 'A build is finished only when it runs from a clean worker, using only the image and a pinned weight source.',
          },
          scene: {
            kind: 'flow',
            packet: 'image',
            nodes: [
              { label: 'Base image', sub: 'Tested engine stack', tone: 'peach' },
              { label: 'Pinned build', sub: 'Exact versions', tone: 'yellow' },
              { label: 'Test', sub: 'Clean worker', tone: 'sage' },
              { label: 'Registry', sub: 'Near the GPU pool', tone: 'sky' },
              { label: 'GPU worker', sub: 'Same image every time', tone: 'lilac' },
            ],
            caption: 'Build once, test it, publish it and run that exact image in production.',
          },
        },
      ],
    },
    {
      id: 'autoscaling-and-batching',
      title: 'Autoscaling & Batching',
      summary: 'Match GPU capacity to changing traffic and choose a batching style that balances user latency with total throughput.',
      minutes: 9,
      goals: [
        'Explain why autoscaling protects both users and budget',
        'Compare traffic signals with utilization signals',
        'Set the five traffic autoscaling knobs',
        'Compare static, dynamic and continuous batching',
        'Tune batch size and concurrency together',
      ],
      steps: [
        {
          kind: 'Concept',
          title: 'Match capacity to demand',
          body: [
            'Traffic changes through the day. Without autoscaling, a service pays for idle GPUs during quiet hours and misses its latency targets during spikes. The autoscaler adds replicas when demand rises and removes them when demand falls.',
            'Kubernetes groups hardware into a cluster. A **control plane** makes routing and scaling decisions, while the **worker plane** runs containers. A **replica** runs the model container on its own instance. The two layers work together to keep the service healthy.',
          ],
          points: [
            'Autoscaling protects latency SLAs and avoids idle GPU spend',
            'The control plane decides; the worker plane runs containers',
            'Each replica is one model container on one instance',
          ],
          callout: {
            tone: 'insight',
            title: 'The goal is not maximum utilization',
            text: 'Always keep enough capacity for incoming requests at the target latency, without holding too many idle GPUs.',
          },
          scene: {
            kind: 'flow',
            packet: 'traffic',
            nodes: [
              { label: 'Traffic rises', sub: 'More requests or longer inputs', tone: 'peach' },
              { label: 'Autoscaler', sub: 'Checks signals and limits', tone: 'yellow' },
              { label: 'New replicas', sub: 'Warm models join the pool', tone: 'sage' },
              { label: 'Latency holds', sub: 'Users stay inside the SLA', tone: 'sky' },
            ],
            caption: 'Autoscaling turns a demand curve into enough serving capacity.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'Two signals, one decision',
          body: [
            'Scale on **traffic** and on **utilization** together. Traffic is the number of requests in the system. It can rise before GPUs are busy, so it acts as an early warning. Utilization covers GPU compute and memory, but it is a lagging signal.',
            'The signals can diverge. A few 100k-token uncached prefills can use more GPU than many small cache-hit requests. Plain request count would badly under-scale this mixed workload, so watch both. Use token-aware signals for scaling.',
          ],
          points: [
            'Traffic signals are proactive; utilization signals show current load',
            'Long prompts can consume more GPU than many short requests',
            'Use both signals instead of trusting either one alone',
          ],
          callout: {
            tone: 'warning',
            title: 'Count does not equal load',
            text: 'A single 10,000-token request can weigh more than a hundred short requests. Capacity decisions must reflect token work, not only request count.',
          },
          scene: {
            kind: 'compare',
            left: {
              title: 'Traffic signals',
              tone: 'yellow',
              items: ['Requests in the system', 'Proactive and quick to react', 'Misses prompt-length differences'],
            },
            right: {
              title: 'Utilization signals',
              tone: 'sky',
              items: ['GPU compute and memory', 'Shows real pressure', 'Lags behind a sudden spike'],
            },
            caption: 'Traffic sees a wave coming. Utilization confirms how hard it hits the GPUs.',
          },
        },
        {
          kind: 'Practice',
          title: 'The five autoscaling knobs',
          body: [
            'A traffic autoscaler has five main settings: **min replicas**, **max replicas**, **autoscaling window**, **scale-down delay** and **concurrency target**. Minimum replicas keep a warm floor. Maximum replicas cap spend. These settings decide when replicas appear and when they leave.',
            'The window decides how much history counts. A longer scale-down delay avoids cutting capacity during a brief pause, but costs money when traffic truly cools. The concurrency target sets how many requests each replica should handle.',
          ],
          points: [
            'Min and max replicas set the floor and the ceiling',
            'The window and scale-down delay control how patient the autoscaler is',
            'The concurrency target links traffic per replica to batching',
          ],
          callout: {
            tone: 'warning',
            title: 'Fast down, slow up is expensive',
            text: 'Scaling down too early causes repeated cold starts. Scaling up too late breaks the latency target. Tune both delays against real traffic.',
          },
          scene: {
            kind: 'timeline',
            items: [
              { label: 'Min replicas', sub: 'Warm floor', tone: 'peach' },
              { label: 'Max replicas', sub: 'Spend ceiling', tone: 'yellow' },
              { label: 'Window', sub: 'History used', tone: 'sage' },
              { label: 'Scale-down delay', sub: 'Patience before removal', tone: 'sky' },
              { label: 'Concurrency target', sub: 'Load per replica', tone: 'lilac' },
            ],
            caption: 'Five settings turn a traffic signal into a replica count.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'Three ways to batch requests',
          body: [
            '**Static batching** waits until a batch is full. **Dynamic batching** waits until the batch is full or a short cutoff time passes. **Continuous batching** keeps the GPU busy and swaps requests at token level as slots free up.',
            'vLLM, SGLang and TensorRT-LLM all implement continuous batching. TensorRT-LLM calls it in-flight batching. Larger batches raise total throughput, but each user may wait longer for a token. Tune the batch size for the latency target your users actually feel.',
          ],
          points: [
            'Static: wait for a full batch',
            'Dynamic: wait for a full batch or a time cutoff',
            'Continuous: swap requests at token level as slots free up',
          ],
          callout: {
            tone: 'insight',
            title: 'One slot opens, one request enters',
            text: 'Continuous batching avoids the bubble at the end of a batch. A short request can finish while longer requests keep running.',
          },
          scene: {
            kind: 'stack',
            layers: [
              { label: 'Static batching', sub: 'Wait until the batch is full', tone: 'peach' },
              { label: 'Dynamic batching', sub: 'Full batch or a cutoff time', tone: 'yellow' },
              { label: 'Continuous batching', sub: 'Token-level swap as slots free up', tone: 'sage' },
            ],
            caption: 'Batching evolves from rigid groups to a continuously flowing batch.',
          },
        },
        {
          kind: 'Recap',
          title: 'Tune the latency-throughput dial',
          body: [
            'Batch size is a dial, not a switch. Small batches keep per-user latency low but leave throughput on the table. Large batches raise throughput and make each request slower. Tune across several batch sizes for your real traffic mix.',
            'Match the concurrency target to the replica batch size. Scale up when every replica reaches maximum concurrency. Scale down when new replicas launch half-full batches. Small changes can shift both numbers a lot, so re-test at peak. Then test the setting under a real load spike.',
          ],
          points: [
            'Measure per-user latency and total throughput together',
            'Scale up at the concurrency limit; scale down on half-full batches',
            'Re-test after changing the model, prompt lengths or traffic mix',
          ],
          callout: {
            tone: 'tip',
            title: 'Practical rule',
            text: 'Pick the smallest batch that meets the latency target at peak. Then set the concurrency target so replicas fill that batch predictably.',
          },
          scene: {
            kind: 'quadrant',
            xLabel: 'Throughput',
            yLabel: 'Per-user latency',
            points: [
              { label: 'Small batch', x: 0.22, y: 0.2, tone: 'sage' },
              { label: 'Tuned batch', x: 0.52, y: 0.46, tone: 'peach' },
              { label: 'Oversized batch', x: 0.86, y: 0.84, tone: 'rose' },
            ],
            caption: 'The sweet spot meets the latency target with enough throughput. Bigger is not always better.',
          },
        },
      ],
    },
    {
      id: 'cold-starts-routing-and-queues',
      title: 'Cold Starts, Routing & Queues',
      summary: 'Cut the time from request to ready replica and send each request to the worker that can serve it fastest.',
      minutes: 9,
      goals: [
        'Name the four stages of a cold start',
        'Reduce image and weight loading time',
        'Cache compiled engines safely',
        'Route by cache and adapter locality, not request count',
        'Use queues, scale to zero and independent scaling well',
      ],
      steps: [
        {
          kind: 'Mechanism',
          title: 'The four stages of a cold start',
          body: [
            'A cold start is the time from “we need another replica” to “the replica serves tokens”. It has four stages: **GPU procurement**, **image loading**, **model loading** and **engine startup**. Each stage has a different owner and a different fix.',
            'Procurement is mostly a provider or contract issue unless warm nodes are pooled. Engineers can shrink images and weights, raise storage bandwidth and cache compiled engines. Measure each stage so you fix the real delay.',
          ],
          points: [
            'Procurement: get a GPU instance',
            'Image loading: pull the container to the worker',
            'Model loading and engine startup: bring the model to ready state',
          ],
          callout: {
            tone: 'insight',
            title: 'Four clocks, not one',
            text: 'A fast model load cannot rescue a slow GPU allocation. Track each stage separately and set a budget for each one.',
          },
          scene: {
            kind: 'timeline',
            items: [
              { label: 'GPU procurement', sub: 'Find or start an instance', tone: 'peach' },
              { label: 'Image loading', sub: 'Pull the container', tone: 'yellow' },
              { label: 'Model loading', sub: 'Read weights into VRAM', tone: 'sage' },
              { label: 'Engine startup', sub: 'Compile, warm up, serve', tone: 'sky' },
            ],
            caption: 'Cold starts add four separate delays before the first token can be served.',
          },
        },
        {
          kind: 'Tradeoff',
          title: 'Load weights separately',
          body: [
            'Shrink the image and use quantized weights where quality allows. For very large models, do not bake weights into the container. Load them from a source cached in the same datacenter and stream them into the node at close to its network bandwidth.',
            'Third-party egress from Hugging Face or object storage adds latency, limits and cost. Multi-hundred-billion-parameter weights need gigabytes per second. A local cache or peer-to-peer distribution inside the cluster is often the only way to hit that.',
          ],
          points: [
            'Smaller images pull faster; quantized weights read faster',
            'Keep very large weights outside the image',
            'Serve weights from a fast source inside the same datacenter',
          ],
          callout: {
            tone: 'warning',
            title: 'Egress is a bottleneck',
            text: 'A model download from the public internet can dominate a cold start. Test the real download path from the production region.',
          },
          scene: {
            kind: 'compare',
            left: {
              title: 'Weights inside image',
              tone: 'rose',
              items: ['Huge image pull', 'Every start re-downloads everything', 'Slow to update the model'],
            },
            right: {
              title: 'Weights loaded separately',
              tone: 'sage',
              items: ['Small engine image', 'Fast local weight source', 'Model updated without rebuilding'],
            },
            caption: 'Separate model weights from the serving software to make both easier to move.',
          },
        },
        {
          kind: 'Practice',
          title: 'Cache the compiled engine',
          body: [
            'TensorRT-LLM and optimized PyTorch can spend minutes compiling kernels during startup. Cache the built engine on disk so the next replica loads it instead of compiling again. The cache is a major cold-start win for repeat starts.',
            'A cached engine is valid only for the exact GPU type, CUDA version and dependencies that built it. A node with a different GPU or library version must rebuild. Treat the cache key as part of your deployment contract.',
          ],
          points: [
            'Compilation can take minutes; cache the result',
            'The cache must match GPU type, CUDA and dependencies',
            'Validate the cache on every infrastructure upgrade',
          ],
          callout: {
            tone: 'warning',
            title: 'A stale cache fails late',
            text: 'A cache from a different stack may load and then crash, or run slowly. Invalidate it when the base image or GPU pool changes.',
          },
          scene: {
            kind: 'flow',
            packet: 'compiled engine',
            nodes: [
              { label: 'Start replica', sub: 'Fresh instance', tone: 'peach' },
              { label: 'Compile', sub: 'Minutes on first start', tone: 'yellow' },
              { label: 'Engine cache', sub: 'Keyed by GPU + stack', tone: 'sage' },
              { label: 'Reuse', sub: 'Load and serve', tone: 'sky' },
            ],
            caption: 'Compile once per exact environment, then reuse the engine on later replicas.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'Route smarter than round-robin',
          body: [
            'A **router** decides where each request should go. A **load balancer** evens requests across options at system level. Equal request counts do not mean equal load: one 10,000-token request among 100-token requests can unbalance a replica.',
            '**KV-cache-aware routing** sends matching prefixes to a replica that already holds the cache. **LoRA-aware routing** sends work to a replica that holds the needed adapter. Engines and orchestrators such as NVIDIA Dynamo exchange sequence length, prefix and adapter information to make this possible.',
          ],
          points: [
            'Route by token work and cache locality, not only request count',
            'KV-cache-aware routing protects prefix-cache hits',
            'LoRA-aware routing avoids loading the same adapter everywhere',
          ],
          callout: {
            tone: 'insight',
            title: 'Locality is a feature',
            text: 'A replica with the right prefix cache can start in milliseconds. A replica with the right adapter can answer without loading anything new.',
          },
          scene: {
            kind: 'pillars',
            center: 'Router',
            satellites: [
              { label: 'Replica A', sub: 'Hot prefix cache', tone: 'peach' },
              { label: 'Replica B', sub: 'LoRA adapter loaded', tone: 'yellow' },
              { label: 'Replica C', sub: 'Idle capacity', tone: 'sage' },
              { label: 'Dynamo signals', sub: 'Length, prefix, LoRA', tone: 'sky' },
            ],
            caption: 'A smart router matches each request with the replica that can start it fastest.',
          },
        },
        {
          kind: 'Recap',
          title: 'Queues, scale to zero and independent scaling',
          body: [
            'When demand exceeds capacity, a **queue** holds overflow while replicas start. FIFO is standard; priority queues can favor paid users. New replicas must receive queued work at once, up to their concurrency limit. Scale to zero fits development, bursty tests and periodic jobs, not latency-sensitive light traffic.',
            'Scale each step of a compound pipeline on separate hardware. A voice pipeline may need a small GPU for VAD, a larger one for ASR and a multi-GPU node for the LLM. Keep the steps in one cluster: 10 ms inside a cluster versus 50 ms across clusters adds 40 ms per hop. Five hops add 200 ms, which is 20% of a one-second SLA.',
          ],
          points: [
            'A queue absorbs spikes, but queued work must reach new replicas quickly',
            'Scale to zero only when a cold start fits the user experience',
            'Scale each pipeline component separately, and keep components in one cluster',
          ],
          callout: {
            tone: 'tip',
            title: 'Practical rule',
            text: 'For a latency-sensitive service, start with warm replicas. Use scale to zero for scheduled or bursty work where users accept a short wait.',
          },
          scene: {
            kind: 'timeline',
            items: [
              { label: 'Spike', sub: 'Requests pass capacity', tone: 'peach' },
              { label: 'Queue', sub: 'Overflow waits safely', tone: 'yellow' },
              { label: 'Scale out', sub: 'New replica starts', tone: 'sage' },
              { label: 'Drain', sub: 'New replica takes work', tone: 'sky' },
              { label: 'Scale to zero', sub: 'Idle capacity removed', tone: 'lilac' },
            ],
            caption: 'A queue buys time for the autoscaler. Fast cold starts turn that time into a good experience.',
          },
        },
      ],
    },
    {
      id: 'multicloud-reliability-and-security',
      title: 'Multi-Cloud, Reliability & Security',
      summary: 'Treat GPU capacity across providers and regions as one pool, design for failures and protect data, weights and infrastructure.',
      minutes: 9,
      goals: [
        'Explain the move from siloed clusters to a global pool',
        'Describe control planes and workload planes',
        'Compare reserved, on-demand and spot GPUs',
        'Plan for failures and route around them',
        'Apply the security and compliance checklist',
      ],
      steps: [
        {
          kind: 'Concept',
          title: 'From silos to a global pool',
          body: [
            'Many teams run one cluster per provider or region. One cluster sits idle while another turns work away. Work then waits in one place while another place has spare GPUs. True multi-cloud is a multi-region, multi-provider scheduling layer that treats separate GPU pools as fungible capacity.',
            'A unified pool adds capacity, redundancy and lower latency near users. It also helps compliance: data can stay in a required region while the same control layer manages every pool. Without global scheduling, extra capacity is just more silos.',
          ],
          points: [
            'Siloed capacity cannot move work to where GPUs are free',
            'A global pool improves capacity, redundancy, latency and compliance',
            'Fungible means any eligible pool can run the workload',
          ],
          callout: {
            tone: 'insight',
            title: 'Capacity is a routing problem',
            text: 'The question is not only how many GPUs you own. It is whether a request can reach a free GPU in time.',
          },
          scene: {
            kind: 'compare',
            left: {
              title: 'Siloed clusters',
              tone: 'rose',
              items: ['One queue per provider', 'Idle GPUs beside a full queue', 'Failover needs manual work'],
            },
            right: {
              title: 'Unified global pool',
              tone: 'sage',
              items: ['One schedule across pools', 'Work moves to free capacity', 'Regions cover for each other'],
            },
            caption: 'Global scheduling turns separate GPU islands into one elastic pool.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'Control plane and workload planes',
          body: [
            'A global **control plane** handles deployment and global scaling. It also decides how many replicas each region should run. It consumes real-time events from the workload planes. Each **workload plane** serves inference traffic, makes in-cluster scaling decisions and reports utilization upward.',
            'Keep the layers independent. A control-plane outage should not stop live inference. A failure in one workload plane should not take down the others. This separation lets a regional pool fail while the rest of the fleet keeps serving.',
          ],
          points: [
            'Control plane: deployment, global scaling and fleet state',
            'Workload planes: serve traffic and scale locally',
            'A failure in one plane must not cascade to the others',
          ],
          callout: {
            tone: 'warning',
            title: 'Do not make the brain a single point of failure',
            text: 'Workload planes must keep serving if the global control plane is unreachable. Design the data path to survive the management path.',
          },
          scene: {
            kind: 'pillars',
            center: 'Global control plane',
            satellites: [
              { label: 'US workload plane', sub: 'Serve and scale locally', tone: 'peach' },
              { label: 'EU workload plane', sub: 'Serve and scale locally', tone: 'yellow' },
              { label: 'APAC workload plane', sub: 'Serve and scale locally', tone: 'sage' },
              { label: 'Live events', sub: 'Utilization and health', tone: 'sky' },
            ],
            caption: 'The control plane coordinates deployments. Each workload plane still serves traffic on its own.',
          },
        },
        {
          kind: 'Tradeoff',
          title: 'Buy GPUs three ways',
          body: [
            'Capacity comes from hyperscalers, neoclouds and resellers. Trade cost against uptime SLA, support, regions, instance shape and access to large clusters. **Reserved** blocks last months or years at a discount. **On-demand** instances cost more per hour but stay flexible.',
            '**Spot** instances are cheaper but can be preempted after a short notice. Large deployments blend a cheap reserved baseline with on-demand and spot capacity for peaks. The mix should follow real demand and the cost of an interruption.',
          ],
          points: [
            'Reserved: lowest rate, long commitment',
            'On-demand: flexible, higher hourly rate',
            'Spot: cheapest, can be taken back with short notice',
          ],
          callout: {
            tone: 'tip',
            title: 'Blend, do not bet on one market',
            text: 'Cover the steady baseline with reserved GPUs and let flexible pools absorb peaks. Test that spot loss stays inside the latency budget.',
          },
          scene: {
            kind: 'quadrant',
            xLabel: 'Commitment',
            yLabel: 'Discount',
            points: [
              { label: 'On-demand', x: 0.16, y: 0.24, tone: 'sky' },
              { label: 'Spot', x: 0.3, y: 0.8, tone: 'rose' },
              { label: 'Reserved', x: 0.84, y: 0.66, tone: 'sage' },
            ],
            caption: 'More commitment usually buys a lower rate. Spot offers a discount with interruption risk instead of a long contract.',
          },
        },
        {
          kind: 'Practice',
          title: 'Expect failure and route around it',
          body: [
            'GPUs fail. The Llama 3 team ran 16,000 GPUs for 54 days and saw 419 unexpected interruptions, mostly hardware related. That is about one failure per 50,000 GPU-hours. One 8-GPU node running for a year passes 70,000 GPU-hours, so failure is normal.',
            'Treat health at node level: one bad GPU can implicate its peers. Proactively **cordon** bad nodes and **cycle pods** onto healthy ones. Route with geography in mind: about 5 ms per time zone, so New York to San Francisco is about 15 ms one way. Avoid sending a request across an ocean when local capacity is free.',
          ],
          points: [
            'Plan for about one failure per 50,000 GPU-hours',
            'Cordon unhealthy nodes and reschedule their pods',
            'Use geo-aware routing: about 5 ms per time zone',
          ],
          callout: {
            tone: 'insight',
            title: 'Redundancy has two shapes',
            text: 'Active-active runs live traffic in several places and fails over instantly. Active-passive keeps a hot standby idle until it is needed.',
          },
          scene: {
            kind: 'stats',
            stats: [
              { value: '16,000', label: 'GPUs in the Llama 3 run', sub: '54 days of operation', tone: 'peach' },
              { value: '419', label: 'unexpected interruptions', sub: 'Mostly hardware related', tone: 'yellow' },
              { value: '1 / 50k', label: 'failure per GPU-hour', sub: 'Rough observed rate', tone: 'rose' },
              { value: '5 ms', label: 'per time zone', sub: 'NY to SF is about 15 ms', tone: 'sky' },
            ],
            caption: 'Failure is a routine event at scale. Design the system to detect it, route around it and recover.',
          },
        },
        {
          kind: 'Recap',
          title: 'A production reliability checklist',
          body: [
            'Protect three things: **user data**, **model weights** and **infrastructure**. The simplest win is not storing inputs or outputs unless you need them. Add encryption, container security, network and access controls, workload isolation and third-party penetration tests. Multi-cloud also helps you use compliant providers with SOC 2 Type II or HIPAA coverage.',
            'Support data residency with regional clusters, such as a Toronto-area pool for Canadian data and a New York-area pool for US data. Then review the whole design: a global pool, independent planes, a sensible GPU mix, failure drills and a data map. Test each item before launch.',
          ],
          points: [
            'Do not store inputs or outputs unless required',
            'Protect data, weights and infrastructure with layered controls',
            'Use compliant providers and regional clusters for residency',
          ],
          callout: {
            tone: 'tip',
            title: 'Practical rule',
            text: 'Run a failure drill and a data-flow review before launch. If a region or node fails, the service should keep serving inside the latency target.',
          },
          scene: {
            kind: 'pillars',
            center: 'Production checklist',
            satellites: [
              { label: 'User data', sub: 'Encrypt, minimize, isolate', tone: 'peach' },
              { label: 'Model weights', sub: 'Protect the core asset', tone: 'yellow' },
              { label: 'Infrastructure', sub: 'Access control, no abuse', tone: 'sage' },
              { label: 'Residency', sub: 'Keep data in allowed regions', tone: 'sky' },
            ],
            caption: 'Security and compliance are part of the serving design, not an afterthought.',
          },
        },
      ],
    },
    {
      id: 'deployment-cost-and-client',
      title: 'Deployment, Cost & Client Code',
      summary: 'Release changes safely, compare API and GPU economics, watch the right signals and finish the job in the client.',
      minutes: 10,
      goals: [
        'Test the service with load and shadow traffic',
        'Compare blue-green with a canary release',
        'Estimate API and dedicated GPU cost honestly',
        'Build an observability dashboard that explains itself',
        'Recap the client path and the Baseten production model',
      ],
      steps: [
        {
          kind: 'Practice',
          title: 'Three ways to test',
          body: [
            'Test the whole service, not only the model. **Manual synthetic traffic** checks basic behavior. **Load testing** sends high volume to find limits. **Shadow traffic** copies a sample of production requests to the test system, so prompts, lengths and cache behavior are real.',
            'Testing costs engineering time and GPU time. Start with a random sample of shadow traffic, then run a shorter load test. Traffic follows daily and weekly cycles, so repeat tests at different times and compare the results.',
          ],
          points: [
            'Manual tests check behavior; load tests check limits',
            'Shadow traffic reproduces real prompts and cache behavior',
            'Start small with a random sample, then load test',
          ],
          callout: {
            tone: 'tip',
            title: 'Copy real traffic first',
            text: 'Synthetic prompts often miss the long inputs, repeated prefixes and unusual shapes that cause production latency spikes.',
          },
          scene: {
            kind: 'timeline',
            items: [
              { label: 'Manual tests', sub: 'Synthetic requests, expected results', tone: 'peach' },
              { label: 'Load test', sub: 'Volume, concurrency and limits', tone: 'yellow' },
              { label: 'Shadow sample', sub: 'Random share of live traffic', tone: 'sage' },
              { label: 'Full shadow', sub: 'Compare at production scale', tone: 'sky' },
            ],
            caption: 'Move from small controlled checks to real traffic shapes before a wide rollout.',
          },
        },
        {
          kind: 'Tradeoff',
          title: 'Blue-green vs canary',
          body: [
            '**Blue-green** keeps two identical environments. Cut all traffic to green, and keep blue warm for a fast rollback. It is simple, but 100 GPUs of blue need 100 more green GPUs waiting. That doubles the footprint during the switch.',
            'A **canary** uses less extra capacity. Ready a new deployment, send a small share of live traffic, monitor it and revert on problems. Then ramp from 5% to 25% to 50% to 100%. Autoscaling lets the old deployment shrink. Start the canary with enough replicas, or queued requests create a latency spike.',
          ],
          points: [
            'Blue-green: instant cutover and rollback, double the GPU footprint',
            'Canary: gradual traffic ramp with less extra capacity',
            'Start a canary warm so the first requests do not queue',
          ],
          callout: {
            tone: 'warning',
            title: 'A cold canary is a false alarm',
            text: 'If the new deployment is still starting, early requests wait. That latency spike tests cold-start behavior, not model quality.',
          },
          scene: {
            kind: 'compare',
            left: {
              title: 'Blue-green',
              tone: 'sky',
              items: ['Two identical environments', 'All traffic moves at once', 'Fast rollback, double GPUs'],
            },
            right: {
              title: 'Canary',
              tone: 'peach',
              items: ['Small traffic share first', 'Monitor, then ramp to 100%', 'Less extra capacity'],
            },
            caption: 'Blue-green buys a clean switch with extra GPUs. Canary buys lower cost with a gradual ramp.',
          },
        },
        {
          kind: 'Tradeoff',
          title: 'API tokens vs dedicated GPUs',
          body: [
            'Public API cost is roughly linear: price per million tokens times tokens used, with cache-hit and cache-miss rates and volume discounts. Dedicated GPU cost is not linear. Batch size changes throughput and latency. Traffic patterns leave capacity idle or saturated. Input and output lengths change the work per request.',
            'Compare the total cost of the API model with the total dedicated cost. Do not invent a per-token price for your GPUs. Estimate over at least a week, then add engineering time to GPU cost for the full cost of ownership.',
          ],
          points: [
            'API pricing scales with tokens; GPU cost scales with time and utilization',
            'Batch size, traffic shape and sequence lengths change dedicated cost',
            'Estimate for at least a week and include engineering time',
          ],
          callout: {
            tone: 'tip',
            title: 'Compare totals, not unit prices',
            text: 'A dedicated deployment can look cheap per token at full load and expensive during quiet hours. Use your real daily traffic curve.',
          },
          formula: {
            expr: 'API cost ≈ tokens × price per million tokens',
            note: 'Dedicated cost = GPU-hours × rate + engineering time. Both need your real traffic shape.',
          },
          scene: {
            kind: 'compare',
            left: {
              title: 'Public API',
              tone: 'yellow',
              items: ['Linear in token usage', 'Cache hit and miss rates apply', 'Volume discounts reduce the rate'],
            },
            right: {
              title: 'Dedicated GPUs',
              tone: 'sage',
              items: ['Nonlinear: batch and traffic shape', 'Idle time still costs money', 'Add engineering time to TCO'],
            },
            caption: 'Token pricing is simple but not always cheaper. Dedicated cost depends on how well you fill the GPUs.',
          },
        },
        {
          kind: 'Practice',
          title: 'Build a self-explaining dashboard',
          body: [
            'An observability dashboard shows request volume, input and output sizes, 2XX, 4XX and 5XX counts, and latency at P50, P90 and P99 for TTFT, tokens per second and end-to-end time. It also shows active and starting replicas, CPU, host memory, GPU and GPU memory use, and async queue depth.',
            'Metrics explain each other. A latency spike may come from a traffic surge or from longer inputs. Keep server logs and audit logs of service changes. Send signals to Grafana, Datadog, PagerDuty or Sentry instead of building a separate silo.',
          ],
          points: [
            'Track traffic, errors, latency percentiles, replicas and queue depth',
            'Read metrics together to find the cause of a spike',
            'Keep server logs and audit logs, and integrate existing tools',
          ],
          callout: {
            tone: 'insight',
            title: 'A spike is a clue, not an answer',
            text: 'Pair a latency jump with request size, volume, replica count and queue depth. The cause is usually visible in the neighbors.',
          },
          scene: {
            kind: 'tokens',
            tokens: [
              { text: 'TTFT P50', tone: 'peach' },
              { text: 'TTFT P99', tone: 'yellow' },
              { text: 'Tokens / s', tone: 'sage' },
              { text: '2XX', tone: 'mint' },
              { text: '4XX', tone: 'yellow' },
              { text: '5XX', tone: 'rose' },
              { text: 'Replicas', tone: 'sky' },
              { text: 'Starting', tone: 'sky' },
              { text: 'GPU util', tone: 'lilac' },
              { text: 'GPU mem', tone: 'lilac' },
              { text: 'Queue depth', tone: 'peach' },
              { text: 'Audit log', tone: 'mint' },
            ],
            note: 'Latency percentiles: P50, P90 and P99. Watch starting replicas beside active replicas to see cold starts coming.',
            caption: 'One dashboard should connect demand, errors, latency, capacity and the queue.',
          },
        },
        {
          kind: 'Recap',
          title: 'The whole path, client to platform',
          body: [
            'Every request crosses a **client**, the **network** and the **server**. Reuse sessions: a TLS handshake can consume at least 10% of a 300 ms P95 budget before inference starts. Use async jobs with webhooks for bulk work. Stream text over HTTP, audio over WebSockets and structured service calls over gRPC.',
            'Baseten combines four pillars: performance, infrastructure, tooling and applied expertise. Before launch, check the whole path: container, autoscaling, routing, capacity, deployment, cost, observability and client behavior. A fast model is only useful when every step around it is fast and reliable.',
          ],
          points: [
            'Reuse client sessions and account for TLS time',
            'Match the protocol to the stream: HTTP, WebSockets or gRPC',
            'Review the full production checklist: build, scale, route, protect, deploy, measure, serve',
          ],
          callout: {
            tone: 'tip',
            title: 'Practical rule',
            text: 'Measure end-to-end latency from the user action to the last byte. Optimize the largest step on that path, not only the GPU kernel.',
          },
          scene: {
            kind: 'flow',
            packet: 'request',
            nodes: [
              { label: 'Client SDK', sub: 'Reuse the session', tone: 'peach' },
              { label: 'Network', sub: 'TLS and routing', tone: 'yellow' },
              { label: 'Queue', sub: 'Wait for capacity', tone: 'sage' },
              { label: 'GPU inference', sub: 'Prefill and decode', tone: 'sky' },
              { label: 'Reply', sub: 'Stream to the user', tone: 'lilac' },
            ],
            caption: 'End-to-end latency is the sum of every hop. Optimize the whole path.',
          },
        },
      ],
    },
  ],
};

export default chapter;
