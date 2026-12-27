import type { Chapter } from '../types';

const chapter: Chapter = {
  id: 'foundations',
  number: '00',
  title: 'Foundations',
  icon: 'compass',
  blurb: 'What inference is, why generative serving is different from classic ML, and the three layers every inference engineer works across.',
  lessons: [
    {
      id: 'what-is-inference',
      title: 'What Is Inference?',
      summary: 'Inference is the production half of a model’s life. Learn why generative inference needs a full stack, not only weights and GPUs.',
      minutes: 7,
      goals: [
        'Separate training from inference',
        'Explain why generative serving is hard',
        'Name the three layers of inference',
        'List the six runtime techniques',
        'Read the map of this course',
      ],
      steps: [
        {
          kind: 'Concept',
          title: 'Two phases of a model’s life',
          body: [
            'A generative model lives through two phases. **Training** is the process of learning weights from data. **Inference** is serving that finished model in production so people and applications can use it.',
            'Classic ML inference was simple. Baseten once ran XGBoost models on lightweight CPUs with a small software stack. Generative AI changes the scale: models are large, outputs arrive one token at a time, and users expect fast, reliable service.',
          ],
          points: ['Training learns the weights.', 'Inference puts those weights to work.', 'Generative serving is much harder than classic ML serving.'],
          callout: { tone: 'insight', title: 'The book’s focus', text: 'Inference Engineering is about the runtime, infrastructure and tooling that make generative model serving fast and reliable.' },
          scene: {
            kind: 'compare',
            left: { title: 'Training', tone: 'sky', items: ['Learns weights from data', 'Runs as a large batch job', 'Success = model quality'] },
            right: { title: 'Inference', tone: 'peach', items: ['Serves the finished weights', 'Runs live, request by request', 'Success = speed, cost and uptime'] },
            caption: 'Training creates the model once. Inference serves it millions of times.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'Why weights plus GPUs are not enough',
          body: [
            'You cannot drop model weights on a GPU and expect production-grade speed. A serving stack has to schedule requests, batch them, move weights, cache attention state and coordinate many GPUs.',
            'Each layer has its own failure modes. A slow kernel wastes compute. A full KV cache limits how many users fit. A busy cluster adds queue time. Good inference engineering works on all of these together.',
          ],
          points: ['A model alone is not a service.', 'Kernels, memory and queues all affect users.', 'Optimizing one layer can expose a bottleneck in another.'],
          scene: {
            kind: 'stack',
            layers: [
              { label: 'Model weights', sub: 'the learned parameters', tone: 'sky' },
              { label: 'Runtime', sub: 'batching, caching, kernels, parallelism', tone: 'peach' },
              { label: 'Infrastructure', sub: 'GPUs, clusters, autoscaling, regions', tone: 'yellow' },
              { label: 'Tooling', sub: 'APIs, observability, deployment', tone: 'sage' },
            ],
            caption: 'Production inference is a layered system. The model is only the top input.',
          },
        },
        {
          kind: 'Concept',
          title: 'The three layers of inference',
          body: [
            'The book uses three layers. The **runtime** optimizes one model on a GPU-backed instance, or on several GPUs inside one instance. It covers CUDA, frameworks and engines such as vLLM, SGLang and TensorRT-LLM.',
            '**Infrastructure** scales that runtime across clusters, regions and clouds. **Tooling** presents both at the right abstraction. The goal is enough control to run mission-critical inference and enough abstraction to stay productive.',
          ],
          points: ['Runtime: make one model fast.', 'Infrastructure: serve many copies reliably.', 'Tooling: expose both without hiding what matters.'],
          scene: {
            kind: 'stack',
            layers: [
              { label: 'Tooling', sub: 'how people deploy, observe and call the model', tone: 'sage' },
              { label: 'Infrastructure', sub: 'clusters, capacity, autoscaling and reliability', tone: 'sky' },
              { label: 'Runtime', sub: 'CUDA, PyTorch, engines, kernels and techniques', tone: 'peach' },
              { label: 'GPU hardware', sub: 'compute, memory and interconnects', tone: 'yellow' },
            ],
            caption: 'Runtime, infrastructure and tooling are the three pillars of the book.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'Six levers in the runtime',
          body: [
            'Most runtime work comes down to six ideas. **Batching** lets many requests share a forward pass. **Caching** reuses key-value state across requests. **Quantization** lowers precision to save memory and unlock faster math.',
            '**Speculation** drafts tokens, then validates several at once. **Parallelism** spreads one model over many GPUs. **Disaggregation** puts prefill and decode on separate workers that scale on their own.',
          ],
          points: ['Batch to raise throughput.', 'Cache, quantize and speculate to cut work.', 'Parallelize and disaggregate to use more than one GPU.'],
          scene: {
            kind: 'pillars',
            center: 'Runtime',
            satellites: [
              { label: 'Batching', sub: 'share each pass', tone: 'peach' },
              { label: 'Caching', sub: 'reuse KV state', tone: 'yellow' },
              { label: 'Quantization', sub: 'fewer bits', tone: 'sage' },
              { label: 'Speculation', sub: 'draft and verify', tone: 'sky' },
              { label: 'Parallelism', sub: 'split the model', tone: 'lilac' },
              { label: 'Disaggregation', sub: 'split prefill and decode', tone: 'rose' },
            ],
            caption: 'The same six ideas recur for every model family, with modality-specific tuning.',
          },
        },
        {
          kind: 'Recap',
          title: 'The map of this book',
          body: [
            'The course follows the book. Prerequisites covers product constraints and metrics. Models explains architectures and bottlenecks. Hardware and Software describe the machine and the stack that runs it.',
            'Techniques covers quantization, speculation, caching, parallelism and disaggregation. Modalities extends to vision, speech, images and video. Production turns the result into a reliable service.',
          ],
          points: ['Start with the product and its latency budget.', 'Then understand the model and the machine.', 'Finish with production reliability and client behaviour.'],
          scene: {
            kind: 'timeline',
            items: [
              { label: 'Prerequisites', sub: '01 · app, model, metrics', tone: 'sky' },
              { label: 'Models', sub: '02 · architecture and bottlenecks', tone: 'peach' },
              { label: 'Hardware', sub: '03 · GPUs and memory', tone: 'yellow' },
              { label: 'Software', sub: '04 · CUDA to engines', tone: 'sage' },
              { label: 'Techniques', sub: '05 · five optimizations', tone: 'lilac' },
              { label: 'Modalities', sub: '06 · speech, image, video', tone: 'rose' },
              { label: 'Production', sub: '07 · scale and reliability', tone: 'mint' },
            ],
            caption: 'Seven chapters connect the product goal to the production service.',
          },
        },
      ],
    },
    {
      id: 'the-inference-stack',
      title: 'The Inference Stack',
      summary: 'Follow one request from the engine to the GPU, then out to autoscaling clusters and the tooling that ties everything together.',
      minutes: 7,
      goals: [
        'Place the engine, framework and CUDA in one stack',
        'See how batching and caching share work',
        'Explain what quantization and speculation save',
        'Move from one replica to a global capacity pool',
        'Choose the right level of abstraction',
      ],
      steps: [
        {
          kind: 'Concept',
          title: 'One model, one GPU instance',
          body: [
            'At the smallest scale, one model runs on one GPU-backed instance. A request enters the inference engine, for example vLLM. The engine calls PyTorch operations, which launch CUDA kernels on the GPU.',
            'Each layer has a clear job. The engine owns scheduling and memory. The framework exposes tensor operations. CUDA runs parallel kernels. The GPU supplies compute and memory bandwidth.',
          ],
          points: ['The engine schedules requests and manages memory.', 'PyTorch describes the model as tensor operations.', 'CUDA kernels execute those operations on the GPU.'],
          scene: {
            kind: 'flow',
            nodes: [
              { label: 'Request', sub: 'prompt + limits', tone: 'sky' },
              { label: 'Engine', sub: 'vLLM or SGLang', tone: 'peach' },
              { label: 'PyTorch', sub: 'tensor operations', tone: 'yellow' },
              { label: 'CUDA', sub: 'parallel kernels', tone: 'sage' },
              { label: 'GPU', sub: 'compute + memory', tone: 'lilac' },
            ],
            packet: 'one request',
            caption: 'The runtime stack between one request and the GPU.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'Batching and caching share work',
          body: [
            'A GPU is wasteful with one small request. **Batching** lets several requests share the same forward pass, so one read of the weights serves many users. This raises total throughput.',
            '**Caching** works on repeated input. With prefix caching, a new request that starts with the same system prompt or document reuses the stored KV cache. It skips that prefill work and reaches the first token sooner.',
          ],
          points: ['Batching shares weight reads across requests.', 'Prefix caching shares KV state across matching starts.', 'Both improve throughput without changing the model.'],
          scene: {
            kind: 'flow',
            nodes: [
              { label: 'Request A', sub: 'shared system prompt', tone: 'peach' },
              { label: 'Request B', sub: 'same prefix, new question', tone: 'yellow' },
              { label: 'Scheduler', sub: 'continuous batching', tone: 'sky' },
              { label: 'Prefix cache', sub: 'reuse matching KV', tone: 'sage' },
              { label: 'GPU batch', sub: 'one pass, many users', tone: 'lilac' },
            ],
            caption: 'Batching fills the GPU. Prefix caching removes work before the batch even forms.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'Quantize, speculate and split',
          body: [
            'Techniques attack different costs. **Quantization** stores weights in fewer bits, so they take less memory and load faster. **Speculation** uses spare compute to draft several tokens, then validates them together.',
            '**Parallelism** splits a model that does not fit on one GPU. **Disaggregation** separates compute-bound prefill from memory-bound decode. Use each one only when measurements show the bottleneck it fixes.',
          ],
          points: ['Quantization reduces weight size and memory traffic.', 'Speculation trades spare compute for more tokens per pass.', 'Parallelism and disaggregation add hardware to remove a limit.'],
          scene: {
            kind: 'bars',
            bars: [
              { label: 'Weights in FP16', value: 100, display: '2 bytes / value', tone: 'peach' },
              { label: 'Weights in FP8', value: 50, display: '1 byte / value', tone: 'yellow' },
              { label: 'Weights in INT4', value: 25, display: '0.5 byte / value', tone: 'sage' },
            ],
            caption: 'Lower precision shrinks the memory footprint. Quality checks decide how far you can go.',
          },
        },
        {
          kind: 'Concept',
          title: 'From one replica to a global pool',
          body: [
            'Traffic changes through the day. At small scale, **autoscaling** adds and removes replicas to match demand. Past a few hundred GPUs, the harder problem is getting enough **capacity** in the right places.',
            'Separate clusters in different clouds or regions create silos: some sit idle while others are starved. The end state is one unified global pool. A scheduler places work on any available GPU and keeps requests near users.',
          ],
          points: ['Autoscaling matches replica count to demand.', 'Capacity becomes the limit at large scale.', 'A unified pool removes idle silos and improves reliability.'],
          scene: {
            kind: 'timeline',
            items: [
              { label: 'One replica', sub: 'single GPU instance', tone: 'sky' },
              { label: 'Autoscaling', sub: 'traffic-based replicas', tone: 'peach' },
              { label: 'Capacity', sub: 'many GPUs, many regions', tone: 'yellow' },
              { label: 'Global pool', sub: 'one schedulable resource', tone: 'sage' },
            ],
            caption: 'Scale changes the question from “is this model fast?” to “where is the next free GPU?”.',
          },
        },
        {
          kind: 'Recap',
          title: 'Tooling: control without the busywork',
          body: [
            'There are two bad extremes. A pure **black box** lets you upload weights and returns an API, but gives little control over latency or placement. Raw compute gives total control, but makes you build everything.',
            'The useful middle gives you enough control for mission-critical work and enough abstraction to move fast. Ask what you need to tune, what you need to observe, and what your team should not rebuild.',
          ],
          points: ['Black box: fast to start, low control.', 'Raw compute: full control, high overhead.', 'Best tooling exposes the knobs that matter and automates the rest.'],
          scene: {
            kind: 'quadrant',
            xLabel: 'Control',
            yLabel: 'Productivity',
            points: [
              { label: 'Managed API', x: 0.16, y: 0.86, tone: 'sky' },
              { label: 'Inference platform', x: 0.56, y: 0.66, tone: 'peach' },
              { label: 'Engine + cluster', x: 0.84, y: 0.34, tone: 'yellow' },
              { label: 'Raw GPUs', x: 0.9, y: 0.12, tone: 'rose' },
            ],
            caption: 'Aim for the upper-right: high control with high productivity.',
          },
        },
      ],
    },
  ],
};

export default chapter;
