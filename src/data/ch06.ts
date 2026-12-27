import type { Chapter } from '../types';

const chapter: Chapter = {
  id: 'modalities',
  number: '06',
  title: 'Modalities',
  icon: 'sparkles',
  blurb: 'Apply inference engineering to vision, embeddings, speech, images and video. Each modality keeps the same core ideas but changes the bottlenecks and the metrics that matter.',
  lessons: [
    {
      id: 'vision-video-and-omni',
      title: 'Vision, Video & Omni Models',
      summary: 'See how vision-language, video and omni-modal models turn media into tokens, and why long visual contexts change the cost of inference.',
      minutes: 8,
      goals: [
        'Tell autoregressive and denoising models apart',
        'Explain how a vision encoder feeds an LLM',
        'Count the visual tokens in images and video',
        'Use downsampling as a speed and quality knob',
        'Choose between an omni model and a specialist pipeline',
      ],
      steps: [
        {
          kind: 'Concept',
          title: 'Two families of generative models',
          body: [
            'Most language, speech and embedding models generate output the way an LLM does: one token at a time in a loop. Image and video generators usually work differently. They start with noise in a latent space and refine the whole picture over many denoising steps.',
            'Both families are generative AI, but they stress the stack in different ways. Autoregressive models reuse LLM engines, KV caches and speculation. Denoisers are pipelines of several small models and need different kernels, caching and parallelism.',
          ],
          points: [
            'Autoregressive models emit one token per forward pass',
            'Denoisers refine the whole latent on every step',
            'The architecture family decides which tools and metrics fit',
          ],
          scene: {
            kind: 'compare',
            left: {
              title: 'Autoregressive tokens',
              tone: 'peach',
              items: ['One token at a time', 'Reuses LLM engines and KV cache', 'Watch TTFT and tokens per second'],
            },
            right: {
              title: 'Iterative denoising',
              tone: 'sky',
              items: ['Noise refined over many steps', 'Pipeline of small latent models', 'Watch steps, passes and seconds'],
            },
            caption: 'Two architecture families, each with its own optimization toolbox.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'Anatomy of a vision-language model',
          body: [
            'A vision-language model pairs a standard LLM with a small vision encoder. The encoder turns raw images or video into visual tokens, which join the text prompt in the LLM input. In Mistral Large 3 the encoder is only 2B parameters, while the LLM is 673B.',
            'Encoder designs vary between model families, so runtime support is fragmented. Engines such as vLLM and SGLang matter because they implement many of these encoders. Once the media becomes tokens, the rest of the request looks like ordinary LLM inference.',
          ],
          points: [
            'The vision encoder converts media into tokens',
            'The LLM does the reasoning and writes the answer',
            'Runtime support depends on the encoder implementation',
          ],
          scene: {
            kind: 'stats',
            stats: [
              { value: '2B', label: 'Vision encoder', sub: 'Mistral Large 3', tone: 'sage' },
              { value: '673B', label: 'Language model', sub: 'Mistral Large 3', tone: 'peach' },
              { value: '~1,000', label: 'Visual tokens', sub: 'per high-resolution image', tone: 'sky' },
            ],
            caption: 'A small vision encoder feeds a much larger language model.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'The visual-token bill',
          body: [
            'A high-resolution image adds roughly 1,000 visual tokens to the prompt. Prefill patches, embeds and processes those tokens alongside the text, then decode runs normally over a longer context. The extra tokens also enlarge the KV cache.',
            'Video multiplies the bill. Cinematic video runs at 24 frames per second. At about 1,000 tokens per high-definition frame, a 4-second clip is nearly 100,000 tokens before any downsampling.',
          ],
          points: [
            'Each image adds roughly 1,000 tokens to the prompt',
            'Longer visual context makes prefill and KV cache larger',
            'A 4-second 24 fps clip approaches 100,000 tokens',
          ],
          scene: {
            kind: 'bars',
            bars: [
              { label: 'One image', value: 1000, display: '~1K', tone: 'peach' },
              { label: '1 s video', value: 24000, display: '~24K', tone: 'yellow' },
              { label: '4 s video', value: 96000, display: '~96K', tone: 'rose' },
            ],
            unit: ' tokens',
            caption: 'High-definition video at 24 fps pushes the context toward 100K tokens in four seconds.',
          },
        },
        {
          kind: 'Tradeoff',
          title: 'Downsampling and video pressure',
          body: [
            'Downsampling is a new speed and quality knob. A high-resolution image uses about four times the tokens of a low-resolution version and shows more detail. That trade is rarely worth it for one image, but it matters for many images or long video clips.',
            'High-quality video understanding still needs the whole clip in one call. Practical systems cut resolution and frame rate, then lean on prefix caching, KV-cache offloading and optimized attention. Audio is often transcribed separately and added to the prompt.',
          ],
          points: [
            'High resolution uses about 4× the tokens of low resolution',
            'Downsample many images or video to fit the budget',
            'Use prefix caching, KV offload and fast attention for video',
          ],
          scene: {
            kind: 'bars',
            bars: [
              { label: 'Low-res image', value: 250, display: '~250', tone: 'sage' },
              { label: 'High-res image', value: 1000, display: '~1,000', tone: 'peach' },
              { label: '100 high-res images', value: 100000, display: '~100K', tone: 'rose' },
            ],
            unit: ' tokens',
            caption: 'Downsampling trades fine detail for a much smaller token and KV-cache footprint.',
          },
        },
        {
          kind: 'Recap',
          title: 'Omni models and the specialist route',
          body: [
            'Omni-modal models accept and produce several modalities in one system. They enable useful combined behaviors, but smaller specialized models are often faster and more accurate inside one domain. Dedicated OCR models, for example, can beat a large VLM at reading text at a fraction of the size.',
            'Production systems often coordinate a pipeline instead: a PDF extractor, an OCR model, an audio transcriber and a VLM, each optimized and scaled on its own hardware. Start with the simplest stage that meets quality, then split a stage only when its cost or latency justifies it.',
          ],
          points: [
            'Autoregressive and denoising models need different tools',
            'Budget roughly 1,000 tokens per image and far more for video',
            'Split omni work into specialized stages when quality or scale demands it',
          ],
          callout: {
            tone: 'tip',
            title: 'Practical rule',
            text: 'Measure tokens per request before choosing a model. One image is cheap; a video clip or a batch of scanned pages can multiply prefill and KV-cache cost by a hundred.',
          },
          scene: {
            kind: 'flow',
            nodes: [
              { label: 'Document or clip', sub: 'many formats', tone: 'ink' },
              { label: 'PDF extractor', sub: 'layout and text', tone: 'sage' },
              { label: 'OCR model', sub: 'small and focused', tone: 'yellow' },
              { label: 'VLM', sub: 'reason over pages', tone: 'peach' },
              { label: 'Answer', sub: 'to the user', tone: 'sky' },
            ],
            caption: 'A modular pipeline lets every stage use the right model and scale independently.',
          },
        },
      ],
    },
    {
      id: 'embedding-models',
      title: 'Embedding Models',
      summary: 'Turn text into vectors for search, RAG and recommendations, then serve high-volume backfills and millisecond lookups without compromise.',
      minutes: 7,
      goals: [
        'Explain what an embedding vector represents',
        'Separate offline backfills from live lookups',
        'Compare encoder-only and LLM-based embedders',
        'Reason about vector size and Matryoshka representations',
        'Validate an optimized embedding deployment',
      ],
      steps: [
        {
          kind: 'Concept',
          title: 'Meaning as a point in space',
          body: [
            'An embedding model maps variable-length input to a fixed-length vector of numbers. The vector places the input in a shared semantic space, where related meanings land close together and unrelated ones sit far apart.',
            'Distances in that shared space power retrieval-augmented generation, search, recommendations, agent memory and vector databases. The model is not asked for a sentence or a label; its entire output is the vector.',
          ],
          points: [
            'The output is a fixed-length vector of numbers',
            'Similar meanings sit close in the vector space',
            'Distances power search, RAG, memory and recommendations',
          ],
          callout: {
            tone: 'insight',
            title: 'Different space, different vector',
            text: 'Vectors from different embedding models are not comparable, even when they have the same length. Re-embed the corpus when you change the model.',
          },
          scene: {
            kind: 'quadrant',
            xLabel: 'Semantic direction 1',
            yLabel: 'Semantic direction 2',
            points: [
              { label: 'kitten', x: 0.34, y: 0.68, tone: 'peach' },
              { label: 'cat', x: 0.4, y: 0.61, tone: 'peach' },
              { label: 'puppy', x: 0.5, y: 0.73, tone: 'yellow' },
              { label: 'invoice', x: 0.82, y: 0.24, tone: 'sky' },
              { label: 'quarterly report', x: 0.88, y: 0.31, tone: 'sky' },
              { label: 'query: house pet', x: 0.44, y: 0.66, tone: 'sage' },
            ],
            caption: 'Related meanings form clusters; a live query lands near the best matches.',
          },
        },
        {
          kind: 'Practice',
          title: 'Two traffic profiles',
          body: [
            'Embedding traffic comes in two shapes. Backfills index millions of documents, refresh a product catalog or prepare a training corpus. They care about throughput and can wait. Live lookups answer one search or recommendation query and care about every millisecond.',
            'The same model can serve both, but the deployments should differ if traffic justifies it. Backfills use large batches and long queues. Live queries use small, fast requests with enough replicas to absorb sudden surges.',
          ],
          points: [
            'Backfills optimize for throughput across millions of inputs',
            'Live lookups optimize for low latency on single queries',
            'Use separate deployments when both profiles matter',
          ],
          scene: {
            kind: 'compare',
            left: {
              title: 'High-throughput backfill',
              tone: 'sky',
              items: ['Index millions of documents', 'Huge batches and deep queues', 'Throughput is the main goal'],
            },
            right: {
              title: 'Low-latency lookup',
              tone: 'peach',
              items: ['One search or recommendation', 'Small requests, fast response', 'Every millisecond counts'],
            },
            caption: 'Two traffic profiles for one model type: batch indexing and live retrieval.',
          },
        },
        {
          kind: 'Concept',
          title: 'Encoder-only vs LLM-based embedders',
          body: [
            'BERT-style encoder-only models are usually under 1B parameters and were trained for masked-token prediction. They remain useful for simple, latency-sensitive classification and retrieval tasks where a compact encoder is enough.',
            'LLM-based embedding models are generally 8B parameters or less and are repurposed to emit vectors. They are substantially more capable at understanding rich language, which often justifies their larger size and cost.',
          ],
          points: [
            'Encoder-only embedders are compact and fast',
            'LLM-based embedders capture richer semantics',
            'Choose capability first, then optimize the serving stack',
          ],
          scene: {
            kind: 'compare',
            left: {
              title: 'BERT-style encoder-only',
              tone: 'sage',
              items: ['Usually under 1B parameters', 'Masked-token pretraining', 'Simple, latency-sensitive tasks'],
            },
            right: {
              title: 'LLM-based embedder',
              tone: 'peach',
              items: ['Generally 8B parameters or less', 'Repurposed to emit vectors', 'Stronger semantic understanding'],
            },
            caption: 'Both families produce vectors, but they trade capability against size and latency.',
          },
        },
        {
          kind: 'Tradeoff',
          title: 'Dimensionality and Matryoshka vectors',
          body: [
            'Output vectors range from a few hundred to a few thousand values. Longer vectors can carry more information, and Matryoshka representations let you truncate a vector to trade a little quality for a smaller index.',
            'Dimensionality barely changes inference time, but it strongly changes storage, retrieval and similarity-computation cost. At billions of vectors, that storage and search bill often dominates the model itself.',
          ],
          points: [
            'Vector length mainly changes storage and retrieval cost',
            'Matryoshka training makes shorter truncations useful',
            'Inference time changes little with dimensionality',
          ],
          scene: {
            kind: 'memory',
            blocks: [
              { label: 'Short vector', value: '256 dims', tone: 'sage', span: 2 },
              { label: 'Medium vector', value: '768 dims', tone: 'yellow', span: 4 },
              { label: 'Long vector', value: '2,048 dims', tone: 'peach', span: 7 },
            ],
            total: 'vector values',
            caption: 'Longer vectors store more information and cost more to keep and search.',
          },
        },
        {
          kind: 'Recap',
          title: 'Serving and checking quality',
          body: [
            'LLM-backbone embedders reuse small-LLM optimizations. Runtimes include vLLM, SGLang, Infinity and TEI, while TensorRT-LLM can give the best performance through its optimized XQA attention kernel and fusion. Add parallel tokenization and batch management ahead of the engine, and queue surges well.',
            'FP8 weight quantization usually gives speed with little quality loss, but small models are more sensitive. Run the same inputs through both versions and check cosine similarity: identical vectors score 100%, and a good target is at least 99%. Scale out with one GPU per replica, since model parallelism is not useful at this size.',
          ],
          points: [
            'Tokenize in parallel and batch inputs before the engine',
            'Keep cosine similarity at 99% or better after FP8',
            'Scale embedding traffic with replicas, not model parallelism',
          ],
          callout: {
            tone: 'tip',
            title: 'Skip the wrong optimizations',
            text: 'Embedding tokens are processed in parallel, so prefix caching and disaggregation are not relevant. Spend that effort on batching, queueing and replica count instead.',
          },
          scene: {
            kind: 'flow',
            nodes: [
              { label: 'Input texts', sub: 'batch of documents', tone: 'ink' },
              { label: 'Parallel tokenizer', sub: 'many inputs at once', tone: 'sage' },
              { label: 'Batch manager', sub: 'queue and group', tone: 'yellow' },
              { label: 'Embedding engine', sub: 'XQA and fusion', tone: 'peach' },
              { label: 'Vectors', sub: 'cosine check ≥ 99%', tone: 'sky' },
            ],
            caption: 'The serving pipeline around the model is where embedding latency and throughput are won.',
          },
        },
      ],
    },
    {
      id: 'speech-in-asr',
      title: 'Speech In: ASR & Diarization',
      summary: 'Follow audio through Whisper for live dictation and long recordings, repair rare failures, and add speaker labels with a separate pipeline.',
      minutes: 8,
      goals: [
        'Describe the encoder-decoder path inside Whisper',
        'Meet a 200 ms live transcription target',
        'Use RTF to plan long-file transcription',
        'Detect hallucinations and assign speakers',
        'Choose the right ASR pipeline for the workload',
      ],
      steps: [
        {
          kind: 'Concept',
          title: 'Inside Whisper',
          body: [
            'Automatic speech recognition maps audio to text. Whisper is the leading open family and supports dozens of languages. Its largest, highest-quality model is only 1.55B parameters, so it runs comfortably on MIG slices of H100 GPUs.',
            'Whisper is an encoder-decoder transformer. The encoder turns a log-Mel spectrogram into audio features. The decoder is autoregressive, much like an LLM, and emits text tokens. Most inference time is spent in the decoder, where optimized engines add batching and fast kernels.',
          ],
          points: [
            'Whisper is a 1.55B encoder-decoder model at its largest',
            'The encoder turns spectrograms into audio features',
            'The autoregressive decoder emits text tokens',
          ],
          scene: {
            kind: 'flow',
            nodes: [
              { label: 'Audio', sub: 'speech waveform', tone: 'ink' },
              { label: 'Log-Mel spectrogram', sub: 'time-frequency view', tone: 'sage' },
              { label: 'Encoder', sub: 'audio features', tone: 'yellow' },
              { label: 'Decoder', sub: 'autoregressive text', tone: 'peach' },
              { label: 'Transcript', sub: 'text tokens', tone: 'sky' },
            ],
            caption: 'Whisper encodes the spectrogram once, then spends most of its time decoding text.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'Live transcription under 200 ms',
          body: [
            'For live dictation and voice agents, the target is a 200 ms round trip, roughly human reaction time. With an optimized engine, most remaining gains come from orchestration and infrastructure, not from rewriting the model.',
            'Streaming over WebSockets is the biggest product upgrade: continuous audio goes in and text comes out. A voice activity detector cuts the stream into chunks, each chunk runs through normal inference, and the transcript streams back. Processing chunks in order lets the previous transcript act as context for the next chunk.',
          ],
          points: [
            'Aim for about 200 ms end-to-end in live use',
            'WebSockets stream audio in and text out continuously',
            'A VAD cuts speech into chunks; the prior transcript helps quality',
          ],
          callout: {
            tone: 'insight',
            title: 'Optimize the orchestration',
            text: 'A fast engine is only one part of a live voice loop. Chunking, WebSocket management and GPU scheduling often decide whether the 200 ms budget holds.',
          },
          scene: {
            kind: 'flow',
            nodes: [
              { label: 'Microphone', sub: 'live audio', tone: 'ink' },
              { label: 'VAD', sub: 'find speech chunks', tone: 'sage' },
              { label: 'ASR engine', sub: 'in-flight batching', tone: 'peach' },
              { label: 'Text stream', sub: 'partial transcripts', tone: 'sky' },
            ],
            packet: 'audio',
            caption: 'A live voice loop turns a continuous microphone signal into a continuous text stream.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'Long files and real-time factor',
          body: [
            'Whisper processes audio in 30-second chunks, so an hour-long podcast needs a pipeline. A VAD removes silence and cuts meaningful segments, then chunks run in parallel across GPUs or MIG slices, and transcripts are stitched back by timestamp.',
            'Real-Time Factor measures speed. A typist who needs 30 minutes for one hour of audio has RTF 2×. An optimized deployment that transcribes an hour in under four seconds reaches RTF 1000×. Throughput improves roughly linearly as GPUs are added.',
          ],
          points: [
            'Whisper works on 30-second chunks',
            'Remove silence and parallelize chunks across GPUs',
            'One hour in under 4 seconds is about RTF 1000×',
          ],
          scene: {
            kind: 'stats',
            stats: [
              { value: '30 s', label: 'Whisper chunk limit', sub: 'split long audio carefully', tone: 'yellow' },
              { value: 'RTF 1000×', label: 'Optimized transcript', sub: '1 hour in under 4 seconds', tone: 'peach' },
              { value: '≈ linear', label: 'GPU scaling', sub: 'more chunks at once', tone: 'sage' },
            ],
            caption: 'Parallel chunks turn a slow sequential transcript into a high-throughput batch job.',
          },
        },
        {
          kind: 'Practice',
          title: 'Diarization and hallucination repair',
          body: [
            'Parallel chunks lose the quality benefit of a shared prefix, so long-file pipelines must detect hallucinations. Look for repeated words or phrases, an odd compression ratio or an unusual words-per-minute rate. Repair a bad chunk by rerunning it at higher temperature or cutting it into smaller pieces.',
            'Diarization assigns who spoke when. Voice features are extracted, segmented and clustered across the file, then speaker changes are timestamped. It is a separate pipeline of classic ML models, not one transformer, and even when optimized it takes at least twice as long as transcription.',
          ],
          points: [
            'Spot hallucinations with repetition, compression and WPM checks',
            'Repair bad chunks with higher temperature or smaller cuts',
            'Diarization is a separate pipeline and costs at least 2× transcription time',
          ],
          callout: {
            tone: 'warning',
            title: 'Do not hide a loop',
            text: 'A transcript that repeats the same phrase is usually a decoding loop, not real speech. Re-run that chunk instead of shipping the text.',
          },
          scene: {
            kind: 'flow',
            nodes: [
              { label: 'Long audio', sub: 'hours of speech', tone: 'ink' },
              { label: 'Voice features', sub: 'speaker signatures', tone: 'sage' },
              { label: 'Segment', sub: 'find speaker turns', tone: 'yellow' },
              { label: 'Cluster', sub: 'group similar voices', tone: 'peach' },
              { label: 'Speaker timeline', sub: 'who spoke when', tone: 'sky' },
            ],
            caption: 'Diarization adds a second pipeline after transcription to label each speaker.',
          },
        },
        {
          kind: 'Recap',
          title: 'Practical ASR checklist',
          body: [
            'For live speech, protect the round trip: use WebSockets, a good VAD and an engine with in-flight batching, then benchmark concurrent streams. For long files, remove silence, split into clean chunks and spread them across GPUs. Check every chunk for repetition before stitching.',
            'Plan diarization as its own service with its own latency budget. Because its models are smaller and different from Whisper, it can scale on cheaper hardware, but it should start early in the pipeline so speaker labels are ready when the transcript finishes.',
          ],
          points: [
            'Live: 200 ms target with WebSockets, VAD and batching',
            'Batch: clean chunks, parallel GPUs and hallucination checks',
            'Diarization: separate stages, separate scaling, at least 2× the time',
          ],
          scene: {
            kind: 'compare',
            left: {
              title: 'Live speech',
              tone: 'peach',
              items: ['WebSocket stream and VAD', 'Sequential chunks with prefix', 'Target about 200 ms round trip'],
            },
            right: {
              title: 'Recorded files',
              tone: 'sky',
              items: ['30-second Whisper chunks', 'Parallel chunks across GPUs', 'RTF in the hundreds or thousands'],
            },
            caption: 'Live speech and recorded files use the same model but different pipelines.',
          },
        },
      ],
    },
    {
      id: 'speech-out-and-media',
      title: 'Speech Out, Images & Video',
      summary: 'Optimize text-to-speech, image denoising and video generation, where streaming, guidance passes and context parallelism decide the cost.',
      minutes: 9,
      goals: [
        'Trace text through a TTS model and audio decoder',
        'Measure TTS with first-byte and streaming metrics',
        'Optimize image kernels and compile for the target GPU',
        'Cut guidance passes from 100 to 80 without losing quality',
        'Use caches and context parallelism for video',
      ],
      steps: [
        {
          kind: 'Concept',
          title: 'A text-to-speech LLM',
          body: [
            'Modern text-to-speech systems are fine-tuned LLMs. Orpheus TTS, released in 2025, derives from Llama 3.2 3B. It expands the model vocabulary with tens of thousands of encoded audio tokens and trains on text inputs paired with tokenized speech.',
            'A separate audio decoder turns those tokens into a waveform. Three billion parameters is on the larger end for TTS, so H100 MIG slices are efficient. Weights and KV cache can use FP8, while the decoder needs its own compilation and batching plan.',
          ],
          points: [
            'Orpheus TTS is a fine-tuned Llama 3.2 3B model',
            'The LLM emits audio tokens; a decoder makes the waveform',
            'FP8 and MIG slices make a 3B voice model affordable',
          ],
          scene: {
            kind: 'flow',
            nodes: [
              { label: 'Text', sub: 'what to say', tone: 'ink' },
              { label: 'TTS LLM', sub: 'Orpheus, 3B', tone: 'peach' },
              { label: 'Audio tokens', sub: 'tens of thousands in vocab', tone: 'yellow' },
              { label: 'Audio decoder', sub: 'tokens to waveform', tone: 'sage' },
              { label: 'Speech', sub: 'streamed audio', tone: 'sky' },
            ],
            caption: 'A TTS service is an LLM plus a separate decoder that turns audio tokens into sound.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'Speech metrics and streaming',
          body: [
            'Time to first byte is the speech version of TTFT. Time to first full sentence is more user-oriented, and tokens per second matter only up to a point: real-time audio needs about 80 to 100 tokens per second, and faster generation adds no listening benefit. Orpheus can reach roughly 150 ms TTFB on one H100.',
            'Most TTS is real-time, so optimize concurrent streams per GPU after the first-byte target is met. Stream over WebSockets and match active streams to the tuned batch size. Speech quality falls after about 30 seconds of continuous output. Cascades chain ASR, LLM and TTS with a VAD; speech-to-speech models such as gpt-realtime combine them, but no open option was production-ready at publication.',
          ],
          points: [
            'Measure TTFB, first sentence and tokens per second',
            'About 150 ms TTFB is achievable on one H100',
            'After 80–100 tokens per second, optimize concurrency instead',
          ],
          callout: {
            tone: 'tip',
            title: 'Measure what the listener hears',
            text: 'A fast token stream is not the goal. Track when the first audio byte and first full sentence arrive, then increase concurrent real-time streams.',
          },
          scene: {
            kind: 'timeline',
            items: [
              { label: '~150 ms', sub: 'time to first byte', tone: 'peach' },
              { label: 'First sentence', sub: 'the listener hears meaning', tone: 'yellow' },
              { label: '80–100 tok/s', sub: 'real-time ceiling', tone: 'sage' },
              { label: '~30 s', sub: 'speech quality limit', tone: 'rose' },
            ],
            caption: 'TTS latency is judged in audio milestones, not only in tokens per second.',
          },
        },
        {
          kind: 'Practice',
          title: 'Image kernels and compilation',
          body: [
            'Image generators are pipelines of small models, often 10 to 20 times smaller than frontier LLMs. They are compute-bound, but memory-efficient kernels and fusion are still needed to reach that bound. The three routes are SGLang Diffusion, TensorRT and a custom PyTorch stack.',
            'Attention is the essential kernel: FlashAttention 2 is common, while FA3 and FA4 fit Hopper and Blackwell better. Fuse smaller kernels such as RMSNorm, and use FP8 GEMM kernels for two times the Tensor Core FLOPS. Compile for the exact target GPU and cache the compiled engine, because compilation takes minutes.',
          ],
          points: [
            'Image generation is compute-bound despite smaller models',
            'Fuse RMSNorm and use FP8 GEMM for faster linear layers',
            'Compile and cache the engine for the exact target GPU',
          ],
          scene: {
            kind: 'pillars',
            center: 'Image denoiser',
            satellites: [
              { label: 'FlashAttention', sub: 'FA2, FA3, FA4 by GPU', tone: 'peach' },
              { label: 'RMSNorm fusion', sub: 'fewer memory trips', tone: 'sage' },
              { label: 'FP8 GEMM', sub: '2× Tensor Core FLOPS', tone: 'yellow' },
              { label: 'Compile & cache', sub: 'match the exact GPU', tone: 'sky' },
            ],
            caption: 'Four kernel-level levers turn a compute-bound image model into a fast one.',
          },
        },
        {
          kind: 'Tradeoff',
          title: 'The guidance hack: 100 to 80 passes',
          body: [
            'Each image denoising step normally runs two forward passes: one guided by the prompt and one unconditioned pass. The guidance scale combines them. With 50 steps that is 100 passes. Early steps set the outline and prompt adherence, while later steps only fill in detail.',
            'The model will not turn a cat into a dog late in the run, so guidance can be switched off partway through. Running both passes for the first 30 steps and one pass for the last 20 gives 80 passes instead of 100, usually with no visible quality loss.',
          ],
          points: [
            'Every guided step normally costs two forward passes',
            'Early steps set structure; late steps add detail',
            'Skipping guidance for the last 20 of 50 steps saves 20 passes',
          ],
          formula: {
            expr: '50 steps × 2 = 100 passes   →   30 × 2 + 20 × 1 = 80 passes',
            note: 'Skip the unguided pass for the final 20 steps; quality generally stays high.',
          },
          scene: {
            kind: 'bars',
            bars: [
              { label: 'Full guidance', value: 100, display: '100 passes', tone: 'rose' },
              { label: 'Guidance off late', value: 80, display: '80 passes', tone: 'sage' },
            ],
            unit: ' passes',
            caption: 'Turning guidance off for the final 20 steps removes 20 passes from a 50-step run.',
          },
        },
        {
          kind: 'Recap',
          title: 'Video context parallelism — and your checklist',
          body: [
            'Video generation is the heaviest modality. Models denoise a three-dimensional latent across width, height and time for about 50 steps, usually at batch size one on a full eight-GPU node. Attention takes 70 to 80 percent of compute. Caches that reuse attention outputs speed generation by 30 to 40 percent, and blockwise MXFP8 attention keeps quality while adding compute.',
            'Context parallelism copies all weights to every GPU and splits the context across them. Ring attention passes partial results around the ring, while VAE decoding takes 3 to 5 percent and can also spread across GPUs. Keep early steps and the first and last layers in FP16, quantize the middle, and verify every cache and precision change against quality.',
          ],
          points: [
            'Video: batch size 1, about eight GPUs, attention is 70–80% of compute',
            'Caches can add 30–40% speed; protect early steps and boundary layers',
            'Context parallelism splits context with ring attention; VAE decode is 3–5%',
          ],
          callout: {
            tone: 'tip',
            title: 'Optimize in order',
            text: 'For images, skip late guidance passes first. For video, attack attention with caches and selective precision, then spread the context across GPUs.',
          },
          scene: {
            kind: 'pillars',
            center: 'Video model',
            satellites: [
              { label: 'Attention', sub: '70–80% of compute', tone: 'rose' },
              { label: 'Caches', sub: '30–40% faster', tone: 'sage' },
              { label: 'MXFP8 attention', sub: 'protect early steps', tone: 'yellow' },
              { label: '8-GPU context ring', sub: 'VAE decode 3–5%', tone: 'sky' },
            ],
            caption: 'Video optimization concentrates on attention, caches, selective precision and context parallelism.',
          },
        },
      ],
    },
  ],
};

export default chapter;
