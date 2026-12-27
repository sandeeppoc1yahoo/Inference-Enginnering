import type { Chapter } from '../types';

const chapter: Chapter = {
  id: 'prerequisites',
  number: '01',
  title: 'Prerequisites',
  icon: 'clipboard',
  blurb: 'The product thinking that comes before optimization: pick the right deployment, model and metric, then set a latency and cost budget.',
  lessons: [
    {
      id: 'scale-and-specialization',
      title: 'Scale & Specialization',
      summary: 'Choose between pay-per-token shared APIs and dedicated GPUs, and learn the three signals that say it is time to switch.',
      minutes: 8,
      goals: [
        'Treat optimization as a balance of tradeoffs',
        'Answer the five questions every inference service needs',
        'Explain the pros and cons of shared inference',
        'Explain dedicated deployments and their overhead',
        'Recognize the scale, specialization and orchestration triggers',
      ],
      steps: [
        {
          kind: 'Concept',
          title: 'Optimization means choosing tradeoffs',
          body: [
            'Good inference engineering is not “make one number bigger”. It is choosing the best option among tradeoffs. More throughput can add latency. Higher quality can add cost. The right point depends on the product.',
            'Shared and dedicated inference serve different needs. Most products should start on shared, pay-per-token APIs and move to dedicated GPUs only for a clear business need. Early flexibility is worth more than premature optimization.',
          ],
          points: ['Every optimization trades one resource for another.', 'The product decides which tradeoff is acceptable.', 'Start simple; specialize when the need is real.'],
          callout: { tone: 'insight', title: 'Specialize like an athlete', text: 'An athlete trains for one position. An inference service gets better when it is tuned for one model, one product and one traffic pattern.' },
          scene: {
            kind: 'quadrant',
            xLabel: 'Cost per request',
            yLabel: 'User experience',
            points: [
              { label: 'Shared API', x: 0.3, y: 0.48, tone: 'sky' },
              { label: 'Dedicated, tuned', x: 0.46, y: 0.84, tone: 'sage' },
              { label: 'Dedicated, idle', x: 0.88, y: 0.72, tone: 'rose' },
              { label: 'Over-batched', x: 0.24, y: 0.2, tone: 'yellow' },
            ],
            caption: 'The goal is the top-left region: strong user experience at a sustainable unit cost.',
          },
        },
        {
          kind: 'Concept',
          title: 'Five questions to answer first',
          body: [
            'Before choosing an engine or a GPU, answer five questions. What does the **model** need? What is the app’s **interface**? What is the end-to-end **latency budget**? What are the **unit economics**? What are the **usage patterns**?',
            'The answers turn a vague goal into constraints. For example: “a 7B model, token stream out, 400 ms to first token, under $0.01 per request, with a 10× evening peak.” That is something an engineer can design for.',
          ],
          points: ['Model requirements: size, precision, context.', 'Product requirements: interface, latency, cost, volume.', 'Usage shape: concurrency, daily and weekly peaks.'],
          scene: {
            kind: 'pillars',
            center: 'Your service',
            satellites: [
              { label: 'Model', sub: 'size, context, modality', tone: 'peach' },
              { label: 'Interface', sub: 'what goes in and out', tone: 'yellow' },
              { label: 'Latency', sub: 'the user-facing budget', tone: 'sky' },
              { label: 'Economics', sub: 'cost per request or user', tone: 'sage' },
              { label: 'Usage', sub: 'peaks and concurrency', tone: 'lilac' },
            ],
            caption: 'Five constraints turn “make it fast” into an engineering problem.',
          },
        },
        {
          kind: 'Concept',
          title: 'Shared inference: pay per token',
          body: [
            'With shared inference, you call a public API endpoint and pay for what you consume, usually per million tokens. There is no GPU capacity to manage, no cold starts to fix, and almost no serving engineering.',
            'The tradeoffs are real. Cost grows linearly with usage. The provider’s uptime becomes your ceiling. Other customers compete for the same capacity, and you have little control over latency, rate limits or model quality.',
          ],
          points: ['Zero infrastructure work and fast to start.', 'Per-token cost rises linearly with volume.', 'Uptime, latency and rate limits are mostly outside your control.'],
          scene: {
            kind: 'flow',
            nodes: [
              { label: 'Your app', sub: 'one API call', tone: 'sky' },
              { label: 'Shared endpoint', sub: 'provider gateway', tone: 'peach' },
              { label: 'Shared GPU pool', sub: 'other customers too', tone: 'yellow' },
              { label: 'Tokens', sub: 'pay per use', tone: 'sage' },
            ],
            packet: 'usage-based bill',
            caption: 'Shared inference outsources the stack. You pay for convenience with money and control.',
          },
        },
        {
          kind: 'Concept',
          title: 'Dedicated deployments: rent the GPUs',
          body: [
            'With dedicated inference, you rent GPUs, or buy them for on-premises use, and run your own service. You pay per GPU-hour whether the hardware is busy or idle.',
            'That gives control over the model, engine, batching, latency and uptime. It also adds a serving stack, an on-call surface and a minimum monthly bill. Shared versus dedicated is not the same as closed versus open: open models also have shared endpoints, and closed labs sell dedicated capacity.',
          ],
          points: ['You rent or own the GPUs and pay per GPU-hour.', 'You control the model, engine, latency and reliability.', 'You also own the engineering and the idle-capacity risk.'],
          scene: {
            kind: 'stack',
            layers: [
              { label: 'Your product', sub: 'traffic and request routing', tone: 'sky' },
              { label: 'Your gateway', sub: 'auth, queues, rate limits', tone: 'peach' },
              { label: 'Inference engine', sub: 'batching, cache, kernels', tone: 'yellow' },
              { label: 'Dedicated GPUs', sub: 'reserved capacity, paid hourly', tone: 'sage' },
            ],
            caption: 'Dedicated inference gives you every layer and every responsibility.',
          },
        },
        {
          kind: 'Recap',
          title: 'Three reasons to switch',
          body: [
            'Switch when one of three forces is strong. **Scale:** high steady volume makes dedicated GPUs cheaper than per-token pricing. **Specialization:** a fine-tuned model, strict latency target or high uptime need cannot be met by a shared API.',
            '**Orchestration:** your product chains several models into one pipeline. Keeping them close cuts network hops and deployment complexity. If none of these is true, stay shared and keep shipping the product.',
          ],
          points: ['Scale: unit cost, not vanity.', 'Specialization: a requirement the API cannot meet.', 'Orchestration: many models that should live close together.'],
          scene: {
            kind: 'pillars',
            center: 'Go dedicated',
            satellites: [
              { label: 'Scale', sub: 'per-GPU cost beats per-token', tone: 'peach' },
              { label: 'Specialization', sub: 'custom model or strict target', tone: 'yellow' },
              { label: 'Orchestration', sub: 'multi-model pipeline, fewer hops', tone: 'sage' },
            ],
            caption: 'Move to dedicated only when a clear, immediate business need pulls you there.',
          },
        },
      ],
    },
    {
      id: 'know-your-application',
      title: 'Know Your Application',
      summary: 'Map the product onto latency and throughput needs: workload pattern, online versus offline, consumer versus B2B, and compliance.',
      minutes: 8,
      goals: [
        'Tell a vertical app from a general platform',
        'Identify the key constraint of each AI-native workload',
        'Separate online latency work from offline throughput work',
        'Compare consumer and B2B service needs',
        'Apply data-sovereignty and privacy limits',
      ],
      steps: [
        {
          kind: 'Concept',
          title: 'Vertical apps beat general platforms',
          body: [
            'Most AI products are vertical. A customer-support agent, a code editor or a transcription tool serves a narrow job. That narrowness is useful: it turns into concrete limits on model size, latency, quality and cost.',
            'Only two kinds of products need maximum generality. A foundation-model lab sells a model through a public API for many uses. An inference platform serves many models and use cases. Everyone else should add constraints and optimize for their own product.',
          ],
          points: ['A vertical app has a known job and known constraints.', 'General platforms must optimize for many workloads at once.', 'Constraints make optimization easier.'],
          scene: {
            kind: 'compare',
            left: { title: 'Vertical app', tone: 'sage', items: ['One clear user job', 'Narrow input and output', 'One latency and cost target', 'Deep optimization pays off'] },
            right: { title: 'General platform', tone: 'sky', items: ['Many model families', 'Different modalities', 'Wide range of SLAs', 'Flexibility matters most'] },
            caption: 'Generality costs efficiency. Most products should choose the narrow path.',
          },
        },
        {
          kind: 'Concept',
          title: 'Every workload has a key constraint',
          body: [
            'The product shape tells you what to protect. **Agents** trigger many model calls from one user action, so cost and orchestration matter. **Chat** feels fast when time to first token is low. **Voice** needs low end-to-end latency for natural turn-taking.',
            '**Media** balances output quality against speed. **Search** splits offline corpus embedding from online queries. **Completion** needs output at typing speed. **Moderation** runs many cheap checks. **Recommenders** need consistent latency at high volume.',
          ],
          points: ['Agents: many calls per action.', 'Chat and completion: streaming responsiveness.', 'Media, search, voice and moderation each have a different bottleneck.'],
          scene: {
            kind: 'stats',
            stats: [
              { value: 'TTFT', label: 'Chat', sub: 'first token makes chat feel fast', tone: 'peach' },
              { value: 'E2E', label: 'Voice', sub: 'end-to-end turn latency', tone: 'sky' },
              { value: 'Batch', label: 'Offline search', sub: 'corpus work values throughput', tone: 'sage' },
              { value: 'Many calls', label: 'Agents', sub: 'one action fans out into a loop', tone: 'yellow' },
            ],
            caption: 'Start from the user experience. It names the metric that matters.',
          },
        },
        {
          kind: 'Tradeoff',
          title: 'Online versus offline',
          body: [
            'This is the core latency-versus-throughput split. **Online** work has a waiting user: chat, code completion, voice agents, live assistants. Favor latency and steady per-user speed. **Offline** work has no waiting user: catalog transcription, document processing, corpus embedding. Favor throughput.',
            'One model can serve both, but not optimally on one deployment. With enough volume, run two: a latency-optimized service for live traffic and a throughput-optimized service for batch jobs. Whisper dictation and batch transcription are a common pair.',
          ],
          points: ['Online: a user is waiting, so protect latency.', 'Offline: batch jobs value total throughput.', 'Use two deployments when both workloads are large.'],
          scene: {
            kind: 'compare',
            left: { title: 'Online', tone: 'peach', items: ['A user is waiting now', 'Optimize TTFT and per-user TPS', 'Lowest stable tail latency', 'Scale replicas for peaks'] },
            right: { title: 'Offline', tone: 'sage', items: ['No user waits in real time', 'Optimize tokens per GPU-hour', 'Large batches are fine', 'Queue and process in waves'] },
            caption: 'Same model, different objective. Separate deployments let each one win.',
          },
        },
        {
          kind: 'Tradeoff',
          title: 'Consumer versus B2B',
          body: [
            '**Consumers** are price-sensitive and unpredictable. A viral post can multiply traffic in minutes. Consumer products need low marginal cost, flexibility and enough latency and uptime to stay pleasant.',
            '**B2B** customers bring steadier traffic and better margins, but the software often sits in a revenue path. Availability and consistently low latency come first; cost and scale are secondary. Both must respect data-sovereignty, privacy and regulatory limits.',
          ],
          points: ['Consumer: spikes, price sensitivity, flexible capacity.', 'B2B: steady load, high uptime, low tail latency.', 'Compliance limits where data and GPUs may live.'],
          scene: {
            kind: 'bars',
            bars: [
              { label: 'Consumer: traffic spike', value: 92, display: '10× in minutes', tone: 'rose' },
              { label: 'Consumer: margin', value: 35, display: 'thin per user', tone: 'yellow' },
              { label: 'B2B: traffic stability', value: 78, display: 'high', tone: 'sage' },
              { label: 'B2B: uptime need', value: 95, display: 'four nines', tone: 'sky' },
            ],
            caption: 'Consumer and B2B traffic stress different parts of the system.',
          },
        },
        {
          kind: 'Recap',
          title: 'Compliance is a design input',
          body: [
            'Data rules shape the architecture. **Data sovereignty** may require GPU regions inside a country or region. **Privacy** limits how inputs and outputs are stored, logged or used for training. **Regulation** adds industry rules for health, finance or public sector work.',
            'Bring security and legal in early. A design that sends Canadian data to a US cluster is hard to fix after launch. Multi-cloud capacity management helps here, because it lets one control plane place workloads in approved regions.',
          ],
          points: ['Check allowed GPU regions before architecture.', 'Decide what data you store, log and retain.', 'Treat compliance as a hard constraint, not a cleanup step.'],
          scene: {
            kind: 'flow',
            nodes: [
              { label: 'User request', sub: 'may contain private data', tone: 'sky' },
              { label: 'Data boundary', sub: 'region, consent, retention', tone: 'yellow' },
              { label: 'Approved region', sub: 'country or zone', tone: 'peach' },
              { label: 'Model response', sub: 'logs and storage policy', tone: 'sage' },
            ],
            caption: 'Compliance adds fixed boundaries. The serving stack has to fit inside them.',
          },
        },
      ],
    },
    {
      id: 'model-selection',
      title: 'Choose, Evaluate & Adapt',
      summary: 'Pick the smallest model that passes your own evals, then decide whether fine-tuning or distillation can shrink it further.',
      minutes: 8,
      goals: [
        'Choose the smallest sufficient model',
        'Build product evals instead of chasing public benchmarks',
        'Explain when fine-tuning helps',
        'Explain what distillation copies from a teacher',
        'Choose among prompting, fine-tuning and distillation',
      ],
      steps: [
        {
          kind: 'Concept',
          title: 'The smallest sufficient model wins',
          body: [
            'All else equal, fewer parameters mean faster and cheaper inference. Model choice is the biggest performance decision you make, larger than choosing an engine or a speculation method.',
            'Start with a frontier pay-per-token API before product-market fit. At scale, test smaller models and choose the smallest one that passes your task. It may still be a trillion-parameter model, but always check the smaller candidates. Prefer popular architectures, because engines support them best.',
          ],
          points: ['Model choice moves latency and cost more than most runtime tweaks.', 'Use a frontier API while requirements are still changing.', 'Test smaller candidates before committing to a large model.'],
          scene: {
            kind: 'bars',
            bars: [
              { label: '8B model', value: 12, display: 'fast · lowest cost', tone: 'sage' },
              { label: '70B model', value: 46, display: 'balanced', tone: 'yellow' },
              { label: '671B model', value: 100, display: 'largest cost and latency', tone: 'rose' },
            ],
            caption: 'Relative serving cost grows with parameter count. Quality must justify the jump.',
          },
        },
        {
          kind: 'Practice',
          title: 'Your evals matter more than leaderboards',
          body: [
            '**Evaluation** systematically measures whether a model works for your product. It stops you from optimizing the wrong model and gives a quality baseline, because every optimization can reduce quality.',
            'Public benchmarks such as MMLU and SWE-bench help shortlist models, but they are saturated or gamed. Goodhart’s Law applies: when a measure becomes a target, it stops being a good measure. Test directly on your hardest real cases and check results against intuition.',
          ],
          points: ['Public benchmarks shortlist; product evals decide.', 'Record a quality baseline before optimizing.', 'Focus on hard, real examples from your traffic.'],
          callout: { tone: 'warning', title: 'Goodhart’s Law', text: 'A model can score well on a benchmark without being good at your task. Build a private eval set from real failures.' },
          scene: {
            kind: 'compare',
            left: { title: 'Public benchmark', tone: 'sky', items: ['Wide, generic tasks', 'Useful for shortlisting', 'Can be saturated or gamed', 'One score for everyone'] },
            right: { title: 'Product eval', tone: 'peach', items: ['Your real inputs', 'Your hardest failures', 'Checked by your rubric', 'Tracks every optimization'] },
            caption: 'Use both, but make product evals the gate for quality.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'Fine-tuning teaches a domain skill',
          body: [
            '**Fine-tuning** adapts a pretrained model to a domain by training it on new examples. The architecture stays the same; the weights change. If a small fine-tuned model passes your evals, latency and cost targets become much easier to reach.',
            'Text-to-SQL shows the extreme. A general coding model with hundreds of billions of parameters can be matched on one task by a fine-tuned model of a few billion parameters. That requires a narrow domain, strong evals and high-quality labeled data. Most domains cannot shrink that far.',
          ],
          points: ['Fine-tuning changes weights, not architecture.', 'A smaller fine-tuned model can match a much larger general model on one task.', 'Narrow scope and clean labels are required for big size reductions.'],
          scene: {
            kind: 'flow',
            nodes: [
              { label: 'Base model', sub: 'general skill · large', tone: 'sky' },
              { label: 'Domain data', sub: 'high-quality labeled examples', tone: 'yellow' },
              { label: 'Fine-tuned model', sub: 'same architecture, new weights', tone: 'peach' },
              { label: 'Smaller serving size', sub: 'faster and cheaper', tone: 'sage' },
            ],
            caption: 'Fine-tuning swaps general breadth for depth in one domain.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'Distillation copies a teacher',
          body: [
            '**Distillation** trains a smaller student to emulate a larger teacher. Unlike fine-tuning on synthetic answers, distillation can expose the teacher’s full probability distribution. The student learns not only the right answer, but the teacher’s preferences and mistakes.',
            'It is less common than fine-tuning. Labs usually train each model size on its own, so a small model does not inherit a larger model’s biases. When only a large model exists, distillation helps. DeepSeek-R1, a 671B model, was distilled onto Llama 3 and Qwen 2.5.',
          ],
          points: ['Teacher distribution → student model.', 'Distillation copies behaviour, good and bad.', 'Useful when a large model exists and no small equivalent does.'],
          scene: {
            kind: 'flow',
            nodes: [
              { label: 'Teacher model', sub: 'large, strong, costly', tone: 'rose' },
              { label: 'Soft targets', sub: 'full probability distribution', tone: 'yellow' },
              { label: 'Student model', sub: 'small, fast, affordable', tone: 'sage' },
            ],
            caption: 'Distillation transfers the teacher’s behaviour into a smaller architecture.',
          },
        },
        {
          kind: 'Recap',
          title: 'Fine-tune or distil?',
          body: [
            'Fine-tune when you need domain skill, a new output style or reliable behaviour on your inputs. Distil when a large teacher sets the quality bar and you need a small model that behaves like it.',
            'Whatever you choose, start with a baseline eval. Compare the adapted model on the same cases, and do not assume a small model wins until it passes both quality and latency targets.',
          ],
          points: ['Domain skill → fine-tune.', 'Emulate a large teacher → distil.', 'No adaptation without a quality baseline and a product eval.'],
          scene: {
            kind: 'quadrant',
            xLabel: 'Adaptation effort',
            yLabel: 'Task fit',
            points: [
              { label: 'Prompting', x: 0.12, y: 0.46, tone: 'sky' },
              { label: 'Fine-tuning', x: 0.58, y: 0.82, tone: 'peach' },
              { label: 'Distillation', x: 0.82, y: 0.58, tone: 'yellow' },
            ],
            caption: 'Use the lightest tool that reaches the quality bar on your evals.',
          },
        },
      ],
    },
    {
      id: 'latency-and-throughput',
      title: 'Latency & Throughput',
      summary: 'Learn the metrics users feel: time to first token, tokens per second, percentiles and end-to-end response time.',
      minutes: 8,
      goals: [
        'Define TTFT and separate prefill from decode',
        'Use the right TPS term and ITL',
        'Match streaming and non-streaming metrics to the product',
        'Read P50, P90, P95 and P99 instead of averages',
        'Measure inference time against the end-to-end budget',
      ],
      steps: [
        {
          kind: 'Concept',
          title: 'TTFT: time to first token',
          body: [
            'With streaming output, the user waits for the first token, then reads as the rest arrives. **Time to first token (TTFT)** measures that first wait. It is driven by **prefill**, the compute-bound pass over the whole input.',
            'The prompt is processed in parallel during prefill. The first output token appears at the end of that pass. Longer prompts, more images or a cold cache all push TTFT up. Prefill speed sets how quickly an answer starts.',
          ],
          points: ['TTFT ends when the first token reaches the user.', 'Prefill processes the input and dominates TTFT.', 'Long prompts and cold caches increase TTFT.'],
          scene: {
            kind: 'timeline',
            items: [
              { label: 'Prefill', sub: 'process whole prompt in parallel', tone: 'peach' },
              { label: 'First token', sub: 'TTFT ends here', tone: 'yellow' },
              { label: 'Decode', sub: 'one token at a time', tone: 'sky' },
              { label: 'Last token', sub: 'total response time', tone: 'sage' },
            ],
            caption: 'Prefill is parallel and compute-bound. Decode is sequential and memory-bound.',
          },
        },
        {
          kind: 'Concept',
          title: 'TPS is three different numbers',
          body: [
            '“Tokens per second” is ambiguous. **Perceived TPS** is what one user sees after the first token. **Total TPS** is the output of the whole service, a throughput metric. **Inter-token latency (ITL)** is the time between two tokens.',
            'A 10 ms ITL equals 100 tokens per second for one user. An ITL of 50 ms feels much slower. Decode is bandwidth-bound, so faster memory or a smaller model raises per-user TPS. Total TPS rises with batching.',
          ],
          points: ['Perceived TPS: speed for one user.', 'Total TPS: throughput of the whole service.', 'ITL: delay between consecutive tokens.'],
          formula: { expr: 'perceived TPS = 1000 / ITL(ms)', note: '10 ms ITL → 100 tokens per second for one user.' },
          scene: {
            kind: 'stats',
            stats: [
              { value: '100 / s', label: 'Perceived TPS', sub: '10 ms between tokens', tone: 'peach' },
              { value: '1,000+ / s', label: 'Total TPS', sub: 'many users batched together', tone: 'sky' },
              { value: '10 ms', label: 'ITL', sub: 'gap between tokens', tone: 'sage' },
            ],
            caption: 'Always say which tokens per second you mean.',
          },
        },
        {
          kind: 'Tradeoff',
          title: 'Stream or wait for the whole answer?',
          body: [
            'Streaming makes a chat response feel instant: the user sees progress after TTFT, even if the full answer takes several seconds. For these products, measure TTFT and per-user TPS.',
            'Some calls do not stream. An agent waiting for a tool call or a classifier needs the complete output before it can act. Individual tokens have no value, so measure total response time from request to complete answer.',
          ],
          points: ['Streaming: users feel TTFT, then per-user TPS.', 'Non-streaming: the whole response is the unit of value.', 'Pick the metric that matches the product interface.'],
          scene: {
            kind: 'compare',
            left: { title: 'Streaming', tone: 'peach', items: ['Chat and completion', 'Value arrives token by token', 'Track TTFT and ITL', 'User sees progress early'] },
            right: { title: 'Non-streaming', tone: 'sky', items: ['Agent tool call', 'Value arrives only at the end', 'Track total response time', 'Partial text is not useful'] },
            caption: 'The same model can need different latency metrics for different products.',
          },
        },
        {
          kind: 'Practice',
          title: 'Percentiles show the pain averages hide',
          body: [
            'Response times are right-skewed: most requests are quick, and a few are very slow. A mean hides those slow outliers. Report **P50**, **P90**, **P95** and **P99**. P95 means one request in twenty is slower than that value.',
            'A service with a good average can still frustrate users every minute if P99 is bad. Good inference work cuts the tail as well as the middle. Track percentiles for TTFT, per-user TPS and end-to-end time.',
          ],
          points: ['P50: the typical request.', 'P95: one in twenty is slower.', 'P99: the tail that creates complaints.'],
          scene: {
            kind: 'bars',
            bars: [
              { label: 'P50', value: 180, display: '180 ms', tone: 'sage' },
              { label: 'P90', value: 420, display: '420 ms', tone: 'yellow' },
              { label: 'P95', value: 700, display: '700 ms', tone: 'peach' },
              { label: 'P99', value: 1400, display: '1,400 ms', tone: 'rose' },
            ],
            caption: 'Illustrative latency distribution. The average would sit near P50 and miss the tail.',
          },
        },
        {
          kind: 'Recap',
          title: 'Measure the whole path',
          body: [
            'Inference time on the GPU is not the same as end-to-end time. End-to-end adds queueing, network travel, TLS setup, application logic and client rendering. Only end-to-end reflects what the user feels.',
            'If inference is fast but end-to-end is slow, fix the queue or network, not the model. Set a latency budget before optimizing, then measure each stage against it.',
          ],
          points: ['Inference time tells you whether the model is fast.', 'End-to-end time tells you whether the user is happy.', 'Fix the largest stage in the budget first.'],
          scene: {
            kind: 'memory',
            blocks: [
              { label: 'Queue', value: '120 ms', span: 1.2, tone: 'yellow' },
              { label: 'Network', value: '80 ms', span: 0.8, tone: 'sky' },
              { label: 'Prefill', value: '300 ms', span: 3, tone: 'peach' },
              { label: 'Decode', value: '500 ms', span: 5, tone: 'sage' },
            ],
            total: '1,000 ms budget',
            caption: 'An example end-to-end budget. Each stage gets a share; the total is what the user experiences.',
          },
        },
      ],
    },
  ],
};

export default chapter;
