import type { Chapter } from '../types';

const chapter: Chapter = {
  id: 'models',
  number: '02',
  title: 'Models',
  icon: 'cpu',
  blurb: 'How generative models work inside, where they spend their time, and why some stages are compute-bound while others wait on memory.',
  lessons: [
    {
      id: 'inside-neural-networks',
      title: 'Inside a Neural Network',
      summary: 'Start with one neuron and build up to the matrix multiplications and activations that power every layer of a modern model.',
      minutes: 8,
      goals: [
        'What a node and a layer compute',
        'How hidden states represent text and images',
        'Why matmul is the core operation',
        'Why depth needs non-linearity',
        'What common activation functions do',
      ],
      steps: [
        {
          kind: 'Concept',
          title: 'A stack of tiny calculators',
          body: [
            'A neural network is a stack of layers. Each node takes numbers in, multiplies them by learned weights, adds a bias, and passes a result on. Nodes in one layer work independently, and connections carry their results to the next layer.',
            'Large language models stack dozens to hundreds of layers: an input layer, hidden layers, and an output layer. The values inside those hidden layers are called hidden states. They are the working representation of the input.',
          ],
          points: [
            'A node computes weighted inputs plus a bias.',
            'Layers connect nodes from input to output.',
            'Hidden states are the values between layers.',
          ],
          callout: {
            tone: 'insight',
            title: 'Weights are learned, not written',
            text: 'Training adjusts every weight and bias. Inference only uses the finished values, so serving work focuses on speed and memory.',
          },
          scene: {
            kind: 'flow',
            nodes: [
              { label: 'Input layer', sub: 'raw features', tone: 'sky' },
              { label: 'Hidden layers', sub: 'learned features', tone: 'peach' },
              { label: 'Output layer', sub: 'prediction', tone: 'sage' },
            ],
            caption: 'Information moves forward layer by layer. Each connection carries a weight learned during training.',
          },
        },
        {
          kind: 'Concept',
          title: 'Hidden states compress and expand',
          body: [
            'Text models turn words into vectors with hundreds or thousands of numbers. Image models do the opposite at the front: they compress millions of pixels into a smaller latent representation before generating pixels again.',
            'An encoder builds an internal representation from the input. A decoder generates output from that representation. Modern language models are decoder-only, while models such as Whisper use both an encoder and a decoder.',
          ],
          points: [
            'Text is expanded into dense vectors.',
            'Images are compressed into a latent grid.',
            'Encoders read input; decoders generate output.',
          ],
          scene: {
            kind: 'compare',
            left: {
              title: 'Text model',
              tone: 'sky',
              items: [
                'Words become token IDs',
                'Each token becomes a vector',
                'Decoder predicts the next token',
              ],
            },
            right: {
              title: 'Image model',
              tone: 'peach',
              items: [
                'Pixels become patches',
                'Patches shrink into a latent grid',
                'Decoder turns latents into pixels',
              ],
            },
            caption: 'Both families use hidden states, but one expands discrete tokens while the other compresses dense pixels.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'One multiply runs the model',
          body: [
            'A linear layer computes y = Wx + b. The input vector x is multiplied by the weight matrix W, then the bias vector b is added. Stacking many of these operations is most of what a transformer does with its weights.',
            'This is matrix multiplication, or matmul. It is fast on parallel hardware because thousands of output values can be computed at the same time. It is also where most of the model weights are used during inference.',
          ],
          points: [
            'W holds learned weights; b holds learned biases.',
            'Matmul maps an input vector to a new vector.',
            'Linear layers hold most model weights.',
          ],
          formula: {
            expr: 'y = Wx + b',
            note: 'x is the input vector, W is the weight matrix, and b is the bias vector.',
          },
          scene: {
            kind: 'formula',
            expr: 'y = Wx + b',
            terms: [
              { label: 'input', value: 'x', tone: 'sky' },
              { label: 'weights', value: 'W', tone: 'peach' },
              { label: 'bias', value: '+ b', tone: 'yellow' },
              { label: 'result', value: 'y', tone: 'sage' },
            ],
            caption: 'Almost every large weight matrix in a model is used as a W in a linear layer like this one.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'Depth collapses without a break',
          body: [
            'Two linear layers in a row can be collapsed into one matrix product. If every layer were linear, adding depth would buy nothing: the whole network would still act like a single matrix. Something must break the straight line.',
            'Activation functions provide that break. They are applied between linear layers and are differentiable, or mostly differentiable, so training can still update the weights. Without them, a deep stack has the same expressive power as one layer.',
          ],
          points: [
            'Linear layers compose into one linear map.',
            'Activations break that composition between layers.',
            'Non-linearity is what makes depth useful.',
          ],
          callout: {
            tone: 'warning',
            title: 'Two matrices, one matrix',
            text: 'W₂(W₁x) is still a linear function of x. Only an activation between them lets the network learn curved, non-linear patterns.',
          },
          scene: {
            kind: 'compare',
            left: {
              title: 'Linear only',
              tone: 'rose',
              items: [
                'W₁ then W₂ collapses to one matrix',
                'Depth adds cost, not power',
                'The model can only fit straight mappings',
              ],
            },
            right: {
              title: 'With an activation',
              tone: 'sage',
              items: [
                'The break blocks collapsing',
                'Each layer can bend the mapping',
                'Depth builds richer features',
              ],
            },
            caption: 'Turning off the activation between layers turns a deep network back into one linear transformation.',
          },
        },
        {
          kind: 'Recap',
          title: 'The activations you will meet',
          body: [
            'ReLU is the simplest common activation: it returns x when x is positive and 0 otherwise. It is cheap to compute. The downside is that negative values carry no gradient, which can make some nodes stop learning.',
            'Modern models often use smoother choices such as SiLU, Swish, or the SwiGLU pattern. These functions keep positive values mostly intact and damp negative values more gently. Most of them map negatives toward zero and preserve useful signal above zero.',
          ],
          points: [
            'ReLU: max(0, x), fast and sparse.',
            'SiLU and Swish are smooth alternatives.',
            'SwiGLU mixes a gated linear path in the feed-forward block.',
          ],
          callout: {
            tone: 'tip',
            title: 'Small cost, big effect',
            text: 'Activations add little to model size and compute. Their job is structural: they make every other layer worth having.',
          },
          scene: {
            kind: 'compare',
            left: {
              title: 'ReLU',
              tone: 'peach',
              items: [
                'Zero for every negative input',
                'Identity for positive input',
                'Cheapest to evaluate',
              ],
            },
            right: {
              title: 'SiLU / Swish / SwiGLU',
              tone: 'sky',
              items: [
                'Smooth curve near zero',
                'Small negative values survive',
                'Common in modern LLMs',
              ],
            },
            caption: 'All of these keep the core trick: a simple non-linear bend between expensive matrix multiplications.',
          },
        },
      ],
    },
    {
      id: 'token-generation-loop',
      title: 'The Token Generation Loop',
      summary: 'Follow a request from tokenizer to sampled token, through prefill, decode, and a transformer block.',
      minutes: 8,
      goals: [
        'How text becomes tokens',
        'How a prompt fills the context window',
        'Why prefill and decode behave differently',
        'How logits become a sampled token',
        'How sampling controls and stop rules work',
      ],
      steps: [
        {
          kind: 'Concept',
          title: 'Text becomes tokens',
          body: [
            'Tokenization is step zero. A tokenizer maps text to integer IDs from a fixed vocabulary. Common words and punctuation often get one token; rare words split into several subword pieces. Most modern vocabularies exceed 100,000 tokens.',
            'The tokenizer is a lookup table, not a neural network. Once text is token IDs, the model can process it. Fewer output tokens means fewer decode passes, so shorter outputs finish sooner.',
          ],
          points: [
            'Tokens are integer IDs, not strings.',
            'Rare words split into subword pieces.',
            'The tokenizer is a fixed lookup.',
          ],
          scene: {
            kind: 'tokens',
            tokens: [
              { text: 'Inference', tone: 'peach' },
              { text: ' turns', tone: 'sky' },
              { text: ' tokens', tone: 'yellow' },
              { text: ' into', tone: 'sage' },
              { text: ' speed', tone: 'lilac' },
              { text: '.', tone: 'rose' },
            ],
            note: 'Illustrative split. Each piece maps to one integer ID in the vocabulary.',
            caption: 'Common words stay whole. Unusual words may need several tokens, and every token costs a decode step.',
          },
        },
        {
          kind: 'Concept',
          title: 'Pack the context window',
          body: [
            'A request can hold an input sequence, an optional reasoning sequence, and an output sequence. Input includes the prompt, chat history, context, and tool signatures. Together with the output, everything must fit inside the context window.',
            'A chat template packs roles and tool definitions into one sequence before tokenization. The max_tokens setting caps only the generated output. A long system prompt or many tool definitions leaves less room for everything else.',
          ],
          points: [
            'Input, reasoning, and output share one window.',
            'The chat template must match the model.',
            'max_tokens limits the generated part only.',
          ],
          callout: {
            tone: 'warning',
            title: 'Template mistakes cost quality',
            text: 'The chat template differs by model. A wrong or missing template can degrade answers even when the weights and engine are correct.',
          },
          scene: {
            kind: 'memory',
            blocks: [
              { label: 'System prompt', value: 'instructions', tone: 'ink', span: 2 },
              { label: 'Tools', value: 'schemas', tone: 'lilac', span: 1 },
              { label: 'User input', value: 'question', tone: 'sky', span: 2 },
              { label: 'Context', value: 'documents', tone: 'yellow', span: 2 },
              { label: 'Output budget', value: 'max_tokens', tone: 'peach', span: 2 },
            ],
            total: 'context window',
            caption: 'Illustrative packing. Every block competes for the same fixed window of token positions.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'Prefill in parallel, then decode',
          body: [
            'Prefill processes the whole input at once. It computes attention for every prompt token and builds the KV cache. Because the input is handled in parallel, prefill creates the large matrix operations that make time to first token compute-bound.',
            'Decode then runs one forward pass per output token. Each pass reads the existing KV cache and appends one new entry. Decode turns the prompt plus new token into logits for the next position, and the loop repeats until a stop token or a limit.',
          ],
          points: [
            'Prefill handles all prompt tokens together.',
            'Prefill builds the KV cache.',
            'Decode adds one token and one cache entry per pass.',
          ],
          scene: {
            kind: 'flow',
            nodes: [
              { label: 'Prompt', sub: 'many tokens', tone: 'sky' },
              { label: 'Prefill', sub: 'parallel pass', tone: 'yellow' },
              { label: 'KV cache', sub: 'keys + values', tone: 'sage' },
              { label: 'Decode', sub: 'one token per pass', tone: 'peach' },
              { label: 'Next token', sub: 'sample + append', tone: 'lilac' },
            ],
            packet: 'token',
            loop: true,
            caption: 'Prefill is a wide parallel step. Decode is a tight loop that turns each new token into the next one.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'From logits to one token',
          body: [
            'A decode pass produces a logit vector with one value for every token in the vocabulary. Higher logits mean the model prefers that token. Normalization turns the logits into probabilities that sum to one.',
            'The engine then samples one token from that distribution and appends it to the sequence. Sampling settings can reshape the distribution before the draw. The chosen token becomes input for the next decode pass.',
          ],
          points: [
            'Logits hold one score per vocabulary token.',
            'Normalization turns scores into probabilities.',
            'One token is sampled and fed back in.',
          ],
          scene: {
            kind: 'bars',
            bars: [
              { label: 'Token A', value: 45, display: '45%', tone: 'peach' },
              { label: 'Token B', value: 30, display: '30%', tone: 'sky' },
              { label: 'Token C', value: 15, display: '15%', tone: 'yellow' },
              { label: 'All others', value: 10, display: '10%', tone: 'ink' },
            ],
            caption: 'Illustrative next-token probabilities after normalization. One token is drawn from this distribution.',
          },
        },
        {
          kind: 'Recap',
          title: 'Sampling and the stop rule',
          body: [
            'Temperature scales the logits before normalization. Top-k keeps only the k most likely tokens, and top-p keeps the smallest set whose probabilities sum to p. Lower settings are more predictable; temperature 0 or top-k 1 is deterministic.',
            'Generation stops when the model emits a stop token or reaches a length limit. Logit biasing can push valid JSON tokens up and invalid ones down for structured output. That same idea supports reliable tool calls.',
          ],
          points: [
            'Temperature, top-k, and top-p reshape sampling.',
            'Low settings reduce variety and increase repeatability.',
            'Stop tokens or limits end the loop.',
          ],
          callout: {
            tone: 'tip',
            title: 'Structured output starts at the logits',
            text: 'Logit biasing can rule out tokens that would break a JSON grammar, making schema-valid output much more likely without retraining the model.',
          },
          scene: {
            kind: 'compare',
            left: {
              title: 'Predictable',
              tone: 'sky',
              items: [
                'Low temperature',
                'Top-k 1 is deterministic',
                'Good for extraction and code',
              ],
            },
            right: {
              title: 'Varied',
              tone: 'peach',
              items: [
                'Higher temperature',
                'Top-p keeps a likely set',
                'Good for brainstorming and style',
              ],
            },
            caption: 'Sampling controls move the same model between repeatable answers and varied ones. They do not change the weights.',
          },
        },
      ],
    },
    {
      id: 'attention-and-kv-cache',
      title: 'Attention and the KV Cache',
      summary: 'See how tokens find the context they need, how a causal mask keeps generation honest, and how the KV cache makes decode linear.',
      minutes: 9,
      goals: [
        'How attention links a token to earlier context',
        'What queries, keys, values, and softmax do',
        'Why heads and causal masks matter',
        'How the KV cache grows during decode',
        'Why attention remains the main cost',
      ],
      steps: [
        {
          kind: 'Concept',
          title: 'Attention links tokens to context',
          body: [
            'Attention lets each token pull information from other tokens. In the sentence shown, the word it only makes sense if you connect it to writing a book. A language model must learn links like that without hand-coded grammar rules.',
            'Each new token builds a query. Earlier tokens offer keys and values. The query is compared with each key to score relevance, and the values are blended according to those scores. This happens inside every attention sublayer.',
          ],
          points: [
            'Attention links a token to related tokens.',
            'A query scores against earlier keys.',
            'Values carry the information that gets mixed.',
          ],
          scene: {
            kind: 'tokens',
            tokens: [
              { text: 'I', tone: 'ink' },
              { text: 'wrote', tone: 'ink' },
              { text: 'a', tone: 'ink' },
              { text: 'book', tone: 'sky', note: 'key' },
              { text: 'because', tone: 'ink' },
              { text: 'it', tone: 'peach', note: 'query' },
              { text: 'felt', tone: 'ink' },
              { text: 'easy', tone: 'ink' },
            ],
            note: 'The query token it must gather meaning from book, not from easy.',
            caption: 'Attention gives the model a way to route meaning from earlier tokens into the token being generated.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'Queries, keys, and values',
          body: [
            'Scaled dot-product attention takes queries Q from the token being generated and keys K plus values V from earlier tokens. It multiplies Q by K transpose to get a score for every token pair, then divides by the square root of the key dimension d.',
            'Softmax turns each row of scores into weights that sum to one. Those weights are multiplied by V, so the output is a blend of earlier values. Scaling by √d keeps scores from growing too large as the head dimension increases.',
          ],
          points: [
            'QKᵀ scores every query against every key.',
            'Softmax turns scores into a weighted mix.',
            'Multiplying by V returns blended values.',
          ],
          formula: {
            expr: 'Attention(Q, K, V) = softmax(QKᵀ / √d) V',
            note: 'd is the key dimension. The √d scale keeps the dot products numerically well behaved before softmax.',
          },
          scene: {
            kind: 'flow',
            nodes: [
              { label: 'Query + Keys', sub: 'QKᵀ', tone: 'sky' },
              { label: 'Scale', sub: '÷ √d', tone: 'yellow' },
              { label: 'Softmax', sub: 'weights sum to 1', tone: 'peach' },
              { label: 'Mix values', sub: 'weights × V', tone: 'sage' },
              { label: 'Output', sub: 'context-rich token', tone: 'lilac' },
            ],
            caption: 'Four simple steps: score, scale, normalize, and mix. Attention sublayers repeat this across many heads.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'Many heads, one causal rule',
          body: [
            'Attention runs in parallel heads. Each head learns its own Q, K, and V projections, so different heads can track different relations such as subject-verb agreement, coreference, or nearby syntax. Their outputs are combined before the next layer.',
            'A language model uses causal self-attention: Q, K, and V all come from the same sequence, and a causal mask blocks future tokens. Token 3 may look at tokens 1, 2, and 3, but never at token 4. This is what makes next-token prediction well defined.',
          ],
          points: [
            'Heads run independent attention patterns in parallel.',
            'Self-attention uses one sequence for Q, K, and V.',
            'The causal mask hides all future positions.',
          ],
          scene: {
            kind: 'matrix',
            rows: ['t1', 't2', 't3', 't4'],
            cols: ['t1', 't2', 't3', 't4'],
            cells: [
              0.9, 0, 0, 0,
              0.5, 0.8, 0, 0,
              0.3, 0.6, 0.7, 0,
              0.2, 0.4, 0.5, 0.9,
            ],
            legend: ['low', 'high'],
            xLabel: 'key position',
            yLabel: 'query position',
            caption: 'Illustrative causal attention weights. Rows show how much each query reads each key; above the diagonal is masked.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'The KV cache makes decode linear',
          body: [
            'Without a cache, each decode step would recompute keys and values for every earlier token. The KV cache stores those tensors. Prefill fills the cache for the whole prompt, and each decode pass appends the new token without touching earlier entries again.',
            'That changes the cost. Prefill attention grows with the square of the input length. Cached decode attention is linear per token in the sequence length because each new query reads a growing list of cached keys and values. The cache lives in GPU memory by default.',
          ],
          points: [
            'Prefill writes the prompt KV cache.',
            'Decode appends one entry per token.',
            'Cached decode avoids recomputing old keys and values.',
          ],
          callout: {
            tone: 'insight',
            title: 'The cache is memory that buys speed',
            text: 'The KV cache shifts work from repeated compute to stored state. That is why it saves time but consumes VRAM, especially with long prompts and large batches.',
          },
          scene: {
            kind: 'memory',
            blocks: [
              { label: 'Prompt KV', value: 'filled in prefill', tone: 'sage', span: 5 },
              { label: 'New token', value: '+1 slot', tone: 'peach', span: 1 },
              { label: 'Free VRAM', value: 'for batching', tone: 'ink', span: 2 },
            ],
            total: 'KV cache in VRAM',
            caption: 'Each decode step writes one new key-value entry. The cache keeps growing until the request finishes.',
          },
        },
        {
          kind: 'Recap',
          title: 'Why attention is still expensive',
          body: [
            'Cached decode is linear per token, not free. Every new token reads all earlier cache entries, and long contexts or large batches make that memory traffic huge. Attention also has to store its intermediate scores and weights, which adds more reads and writes.',
            'That is why attention is the main kernel to optimize, especially for prefill and video generation. It is also sensitive: small numerical errors in attention can compound across tokens, so optimizations must be validated carefully on quality.',
          ],
          points: [
            'Prefill pays quadratic attention over the input.',
            'Decode pays linear cache reads per token.',
            'Attention bugs can compound across generated tokens.',
          ],
          callout: {
            tone: 'warning',
            title: 'The cache is not the whole story',
            text: 'Even with a KV cache, attention can dominate VRAM and bandwidth. Long context makes both the cache size and the per-token read cost grow.',
          },
          scene: {
            kind: 'compare',
            left: {
              title: 'Cached decode',
              tone: 'sage',
              items: [
                'Reads K and V for prior tokens',
                'Computes one new query per layer',
                'Cost per token grows linearly',
              ],
            },
            right: {
              title: 'Prefill / training',
              tone: 'rose',
              items: [
                'Many queries processed at once',
                'Attention grows with N squared',
                'Compute-heavy and worth fusing',
              ],
            },
            caption: 'The same attention formula has very different cost shapes in prefill and decode. Both remain central to inference speed.',
          },
        },
      ],
    },
    {
      id: 'mixture-of-experts',
      title: 'Mixture of Experts',
      summary: 'Learn how sparse models route each token through a few expert blocks, and why batching changes the economics.',
      minutes: 7,
      goals: [
        'What makes a network dense or sparse',
        'How a router chooses experts',
        'What Qwen3-235B-A22B numbers mean',
        'Why batching changes expert use',
        'When MoE is worth the complexity',
      ],
      steps: [
        {
          kind: 'Concept',
          title: 'Dense versus sparse networks',
          body: [
            'Network density is the share of connections that exist between layers. A dense network keeps the full matrix, so every input touches every weight. A sparse network removes most connections, which cuts compute and memory per token.',
            'Mixture of Experts adds sparsity to the linear layers of a transformer. Instead of one giant feed-forward matrix, the layer holds many small expert matrices. Only a few experts run for each token, so total parameter count can be huge while active work stays small.',
          ],
          points: [
            'Dense layers use every weight for every token.',
            'Sparse layers activate only selected pieces.',
            'MoE replaces one large matrix with many experts.',
          ],
          scene: {
            kind: 'compare',
            left: {
              title: 'Dense',
              tone: 'sky',
              items: [
                'One large feed-forward matrix',
                'Every parameter works on every token',
                'Simple and predictable',
              ],
            },
            right: {
              title: 'Sparse MoE',
              tone: 'peach',
              items: [
                'Many smaller expert matrices',
                'A router activates only a few',
                'More total parameters than active work',
              ],
            },
            caption: 'Both replace the same feed-forward layer. The sparse version trades a larger checkpoint for fewer active parameters per token.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'A router picks experts',
          body: [
            'Each MoE layer has a small router network. For every token, the router scores all experts and selects the top few. Those experts process the token, and their outputs are weighted and combined. The other experts do no work for that token.',
            'The pattern differs by layer and token. In Qwen3-235B-A22B, the model has 94 layers and 128 experts per layer, and the router selects 8 experts for each token at each layer. That is why active parameters are far below total parameters.',
          ],
          points: [
            'The router scores every expert for each token.',
            'Only the top few experts run.',
            'Different layers can choose different experts.',
          ],
          scene: {
            kind: 'flow',
            nodes: [
              { label: 'Token', sub: 'hidden state', tone: 'sky' },
              { label: 'Router', sub: 'scores 128 experts', tone: 'yellow' },
              { label: 'Top 8 experts', sub: 'per layer, per token', tone: 'peach' },
              { label: 'Combine', sub: 'weighted output', tone: 'sage' },
            ],
            caption: 'The router is tiny compared with the experts, but it decides which large matrices run for each token.',
          },
        },
        {
          kind: 'Concept',
          title: 'Qwen3-235B-A22B by the numbers',
          body: [
            'The name states the deal: 235 billion total parameters, but about 22 billion active for each token. The router chooses 8 of 128 experts in each of 94 layers. The whole model must be stored, yet only a slice runs for a single request.',
            'That gap is attractive for local inference. A powerful model can fit across fast memory while each request touches a small fraction of the weights. The tradeoff is that serving still needs the full checkpoint and enough VRAM for all experts.',
          ],
          points: [
            '235B total parameters must be stored.',
            'About 22B run per token.',
            '94 layers × 8 of 128 experts per token.',
          ],
          callout: {
            tone: 'insight',
            title: 'Total size is not active work',
            text: 'MoE separates how big the model is from how much compute one token needs. That is the main reason very large sparse models can still be served at interactive speed.',
          },
          scene: {
            kind: 'stats',
            stats: [
              { value: '235B', label: 'total parameters', sub: 'stored in memory', tone: 'ink' },
              { value: '22B', label: 'active per token', sub: 'about 9% of total', tone: 'peach' },
              { value: '8 / 128', label: 'experts chosen', sub: 'in each layer', tone: 'yellow' },
              { value: '94', label: 'MoE layers', sub: 'router in each one', tone: 'sage' },
            ],
            caption: 'Qwen3-235B-A22B shows the central MoE trade: store every expert, but compute with only a small chosen subset.',
          },
        },
        {
          kind: 'Tradeoff',
          title: 'One request versus a full batch',
          body: [
            'For a single request, experts are sparsely used. If 8 of 128 experts run at each layer, most of the checkpoint sits idle. This is why MoE can be efficient for local use and for low-latency single-stream serving.',
            'Production batching changes the picture. Different requests route tokens to different experts, so across a batch almost every expert is active at some point. The layer becomes dense in aggregate unless expert parallelism spreads experts across GPUs and creates sparsity at cluster scale.',
          ],
          points: [
            'Single requests activate a narrow path.',
            'A mixed batch touches almost every expert.',
            'Expert parallelism can restore sparsity across GPUs.',
          ],
          scene: {
            kind: 'compare',
            left: {
              title: 'Single request',
              tone: 'sage',
              items: [
                'One token chooses 8 experts',
                'Most experts stay idle',
                'Active compute stays low',
              ],
            },
            right: {
              title: 'Batched traffic',
              tone: 'rose',
              items: [
                'Requests choose different experts',
                'Almost all experts become active',
                'Expert parallelism keeps it sparse across GPUs',
              ],
            },
            caption: 'The same MoE layer looks sparse or dense depending on how many requests run through it together.',
          },
        },
        {
          kind: 'Recap',
          title: 'When MoE pays off',
          body: [
            'MoE is popular at 100B parameters and above, where a dense model would need enormous compute per token. Below roughly 32B parameters, and especially below 8B, dense models usually run efficiently enough that sparsity adds little.',
            'Narrow tasks such as tab completion also gain less. The model acts like one expert repeated, so routing does not buy much diversity. Choose MoE when the workload benefits from broad knowledge and active-parameter savings, and plan for the full checkpoint and routing overhead.',
          ],
          points: [
            'Strongest fit: large models above 100B parameters.',
            'Small models are usually better dense.',
            'Narrow tasks gain little from routing.',
          ],
          callout: {
            tone: 'tip',
            title: 'Budget for the whole checkpoint',
            text: 'Active parameters set compute, but total parameters set memory. A sparse model still has to load and store every expert.',
          },
          scene: {
            kind: 'quadrant',
            xLabel: 'active work per token',
            yLabel: 'benefit from sparsity',
            points: [
              { label: 'Small dense', x: 0.16, y: 0.14, tone: 'ink' },
              { label: 'Large dense', x: 0.55, y: 0.36, tone: 'sky' },
              { label: 'Single-request MoE', x: 0.34, y: 0.72, tone: 'sage' },
              { label: 'Batched MoE', x: 0.72, y: 0.76, tone: 'peach' },
              { label: 'EP cluster', x: 0.9, y: 0.92, tone: 'yellow' },
            ],
            caption: 'MoE value rises with model scale and with the ability to spread experts across hardware. Small models sit low and to the left.',
          },
        },
      ],
    },
    {
      id: 'image-video-generation',
      title: 'Image and Video Generation',
      summary: 'Walk through a diffusion pipeline, from a text prompt to denoising steps in latent space, and see why video raises the cost again.',
      minutes: 8,
      goals: [
        'Why image models are pipelines',
        'How denoising works in latent space',
        'Why each step runs two forward passes',
        'How few-step models trade quality for speed',
        'What changes when the output is video',
      ],
      steps: [
        {
          kind: 'Concept',
          title: 'A pipeline, not one model',
          body: [
            'Image generators are pipelines of several models. A text encoder turns the prompt into conditioning signals. A denoising model starts from random noise and improves a latent image over many steps. A VAE then converts the final latent into pixels.',
            'Optional parts attach around that core. LoRAs add lightweight style or quality changes. ControlNets use edges or outlines to steer shape and color. Diffusers and ComfyUI expose these pieces as a visible graph rather than one opaque network.',
          ],
          points: [
            'Text encoder turns the prompt into conditioning.',
            'Denoiser iterates in latent space.',
            'VAE decodes the final latent into pixels.',
          ],
          scene: {
            kind: 'flow',
            nodes: [
              { label: 'Prompt', sub: 'text', tone: 'sky' },
              { label: 'Text encoder', sub: 'conditioning', tone: 'yellow' },
              { label: 'Denoiser', sub: '30–50 steps', tone: 'peach' },
              { label: 'VAE', sub: 'latent → pixels', tone: 'sage' },
              { label: 'Image', sub: '1024 × 1024', tone: 'lilac' },
            ],
            caption: 'The prompt is not fed to one giant model. It conditions a denoiser, and a decoder turns the result into an image.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'Denoising happens in latent space',
          body: [
            'A 1024 × 1024 image has over one million pixels. The denoiser rarely works at that size. It works on a latent grid around 128 × 128, which holds roughly one percent as many values. A VAE encoder and decoder handle the mapping to and from pixels.',
            'Latents begin as random noise. Each denoising step updates the whole latent at once, unlike an LLM that emits one token at a time. Most image models need 30 to 50 steps, so the number of steps directly sets the latency.',
          ],
          points: [
            'Latents are much smaller than pixel grids.',
            'Every step updates the whole latent.',
            'More steps usually means more quality and more latency.',
          ],
          callout: {
            tone: 'insight',
            title: 'Small space, whole image',
            text: 'Working in a compressed latent keeps whole-image attention practical. The VAE pays the cost of moving between pixels and latents.',
          },
          scene: {
            kind: 'stats',
            stats: [
              { value: '1.05M', label: 'pixels', sub: '1024 × 1024 image', tone: 'sky' },
              { value: '16K', label: 'latent values', sub: 'around 128 × 128', tone: 'yellow' },
              { value: '~1%', label: 'of pixel values', sub: 'a compressed canvas', tone: 'sage' },
              { value: '30–50', label: 'denoising steps', sub: 'typical image run', tone: 'peach' },
            ],
            caption: 'The denoiser never touches one million pixels directly. It refines a compact latent, and the VAE restores full resolution at the end.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'Guidance doubles each step',
          body: [
            'Each denoising step normally runs two forward passes: one conditioned on the prompt and one unconditioned. A guidance scale combines them. It pushes the result toward the prompt while keeping some of the model natural image prior.',
            'That makes 50 steps equal 100 forward passes. The guidance scale controls the trade between creativity and prompt adherence, and is usually an integer around 4. Higher values follow the prompt more strongly but can look overcooked.',
          ],
          points: [
            'One pass uses the prompt; one does not.',
            'Guidance mixes the two predictions.',
            '50 steps means 100 denoiser passes.',
          ],
          formula: {
            expr: 'guided = uncond + s × (cond − uncond)',
            note: 's is the guidance scale. Each step computes cond and uncond before mixing them.',
          },
          scene: {
            kind: 'formula',
            expr: 'guided = uncond + s × (cond − uncond)',
            terms: [
              { label: 'unconditioned', value: 'no prompt', tone: 'ink' },
              { label: 'conditioned', value: 'with prompt', tone: 'sky' },
              { label: 'guidance', value: 's ≈ 4', tone: 'peach' },
              { label: 'passes per step', value: '2', tone: 'yellow' },
            ],
            caption: 'Classifier-free guidance doubles the work of every step. It also creates a clear quality dial for prompt adherence.',
          },
        },
        {
          kind: 'Tradeoff',
          title: 'Few-step models buy speed',
          body: [
            'Few-step models produce high-resolution images in 8 or fewer denoising steps. They can be 80 to 90 percent faster out of the box, but quality is often noticeably lower than a full 30 to 50 step run. Speed and fidelity move together.',
            'Latent consistency models predict the target latent directly and repeat only a few times. Distillation trains a smaller model to mimic a larger one in fewer steps. Distillation is more common today. Use few-step models for latency-sensitive work where small quality losses are acceptable.',
          ],
          points: [
            'Few-step models use 8 steps or fewer.',
            'Latent consistency predicts the target latent directly.',
            'Distillation copies a slower model into a faster one.',
          ],
          scene: {
            kind: 'bars',
            bars: [
              { label: 'Standard run', value: 50, display: '50 steps', tone: 'ink' },
              { label: 'Few-step model', value: 8, display: '≤ 8 steps', tone: 'peach' },
              { label: 'Consistency pass', value: 4, display: '2–4 repeats', tone: 'yellow' },
              { label: 'After guidance skip', value: 80, display: '80 passes', tone: 'sage' },
            ],
            caption: 'Fewer steps cut latency almost proportionally. The 80-pass bar shows that each step still costs two guided passes unless guidance is skipped.',
          },
        },
        {
          kind: 'Recap',
          title: 'Video adds a time axis',
          body: [
            'Video models resemble image models but are larger: often 3 to 5 times more parameters, with a latent that holds 10 to 100 times more information. The latent now has width, height, and time, and each frame attends to every other frame.',
            'That cost changes serving. Output is fixed at a few seconds, inference takes several seconds per second of video, and batch size is usually one. A full eight-GPU node may serve a single request. Framewise generation drifts, so modern models denoise the whole video together.',
          ],
          points: [
            'Video latents are three-dimensional: X, Y, T.',
            'Batch size is typically one on a full GPU node.',
            'Whole-video denoising avoids framewise drift.',
          ],
          callout: {
            tone: 'warning',
            title: 'Frame by frame goes off the rails',
            text: 'Generating each frame from the last one lets small errors accumulate. Joint denoising over the whole clip keeps motion coherent.',
          },
          scene: {
            kind: 'compare',
            left: {
              title: 'Image latent',
              tone: 'sky',
              items: [
                'Two dimensions: width and height',
                '30–50 denoising steps',
                'Many images can share a batch',
              ],
            },
            right: {
              title: 'Video latent',
              tone: 'peach',
              items: [
                'Three dimensions: X, Y, and T',
                '3–5× more parameters',
                'Batch size one on up to 8 GPUs',
              ],
            },
            caption: 'Adding the time axis raises model size, latent size, attention cost, and hardware per request all at once.',
          },
        },
      ],
    },
    {
      id: 'bottlenecks-and-attention',
      title: 'Bottlenecks and Faster Attention',
      summary: 'Use arithmetic intensity to find which stage is compute-bound or memory-bound, then see how FlashAttention, PagedAttention, and new algorithms reduce the cost.',
      minutes: 9,
      goals: [
        'Tell compute-bound from memory-bound work',
        'Read the roofline and ops:byte ratio',
        'Follow the decode attention arithmetic',
        'Compare FlashAttention and PagedAttention',
        'Know the tradeoffs of new attention algorithms',
      ],
      steps: [
        {
          kind: 'Concept',
          title: 'Two resources, one imbalance',
          body: [
            'A GPU has two key resources for inference: compute, measured in FLOP/s, and memory bandwidth, measured in bytes/s. A stage is compute-bound when it hits the compute ceiling, and memory-bound when it waits on data movement. The slower resource sets the pace.',
            'LLM prefill processes many prompt tokens at once, so large matrix multiplications keep compute busy. LLM decode loads the weights for every token but does far less work per byte, so bandwidth is the limit. Image and video generation are compute-bound because denoising runs heavy attention over the whole latent.',
          ],
          points: [
            'Compute-bound means FLOP/s is the limit.',
            'Memory-bound means bytes/s is the limit.',
            'Prefill and media are compute-bound; decode is memory-bound.',
          ],
          scene: {
            kind: 'compare',
            left: {
              title: 'Compute-bound',
              tone: 'peach',
              items: [
                'Large matrix multiplications',
                'LLM prefill',
                'Image and video denoising',
              ],
            },
            right: {
              title: 'Memory-bound',
              tone: 'sky',
              items: [
                'Weights loaded per token',
                'LLM decode at low batch size',
                'More bandwidth raises TPS',
              ],
            },
            caption: 'The same GPU can be limited by different resources at different stages of one request.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'Ops:byte and the roofline',
          body: [
            'A GPU has an ops:byte ratio: compute speed divided by memory bandwidth. An H100 rated at 989 TFLOP/s dense FP16 with 3.35 TB/s gives about 295 ops per byte. For an algorithm, arithmetic intensity is work divided by memory traffic.',
            'The roofline puts those two numbers together. Below the ridge, the diagonal bandwidth ceiling limits performance. Above the ridge, the flat compute ceiling does. Decode attention sits below the ridge; prefill and image generation sit near the compute roof.',
          ],
          points: [
            'Ops:byte is a property of the hardware.',
            'Arithmetic intensity is a property of the workload.',
            'The ridge tells you which ceiling applies.',
          ],
          formula: {
            expr: 'ops:byte = compute speed ÷ memory bandwidth',
            note: 'H100 example: 989 TFLOP/s ÷ 3.35 TB/s ≈ 295 ops per byte at dense FP16.',
          },
          scene: {
            kind: 'roofline',
            ridge: 0.55,
            points: [
              { label: 'Decode', x: 0.2, y: 0.3, tone: 'sky' },
              { label: 'Image', x: 0.9, y: 0.61, tone: 'yellow' },
              { label: 'Prefill', x: 0.7, y: 0.78, tone: 'peach' },
            ],
            caption: 'Illustrative roofline. Work below the ridge is bandwidth-limited; work that reaches the flat roof is limited by compute.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'A decode attention ledger',
          body: [
            'Take decode attention with head dimension d = 128, sequence length N = 4096, and FP16 values. Q, K, V, and O each hold N × d values, while the score and probability matrices S and P each hold N × N values. S and P are about 32 MiB each.',
            'Counting reads and writes gives 8N² + 8Nd bytes of memory movement. Compute is 4N²d + 3N² operations. Dividing gives about 62 ops per byte. Since 62 is well below the H100 ridge of 295, this decode attention kernel is memory-bound.',
          ],
          points: [
            'S and P are N × N and cost 32 MiB each.',
            'Traffic: 8N² + 8Nd bytes; compute: 4N²d + 3N² ops.',
            'About 62 ops:byte is below the 295 ridge.',
          ],
          formula: {
            expr: '(4N²d + 3N²) ÷ (8N² + 8Nd) ≈ 62 ops:byte',
            note: 'For N = 4096 and d = 128 in FP16, the result is about 62, so the kernel is memory-bound on H100.',
          },
          scene: {
            kind: 'memory',
            blocks: [
              { label: 'Q', value: '1 MiB', tone: 'sky', span: 1 },
              { label: 'K', value: '1 MiB', tone: 'sky', span: 1 },
              { label: 'V', value: '1 MiB', tone: 'sky', span: 1 },
              { label: 'O', value: '1 MiB', tone: 'sky', span: 1 },
              { label: 'S', value: '32 MiB', tone: 'peach', span: 24 },
              { label: 'P', value: '32 MiB', tone: 'yellow', span: 24 },
            ],
            total: 'N = 4096, d = 128, FP16',
            caption: 'The four N × d matrices are tiny next to the two N × N attention matrices. Moving S and P dominates the traffic.',
          },
        },
        {
          kind: 'Mechanism',
          title: 'Two ways to make attention faster',
          body: [
            'FlashAttention attacks memory traffic. It fuses the attention steps into one GPU-specific kernel so scores and probabilities stay on chip instead of being written to memory and read back. It is lossless and especially useful for compute-bound prefill and video.',
            'PagedAttention attacks KV-cache management. It splits the cache into fixed-size pages reached through a lookup table, so the cache can live in fragmented GPU memory instead of one huge contiguous block. That reduces wasted space and duplication between requests.',
          ],
          points: [
            'FlashAttention fuses kernels to cut memory round trips.',
            'PagedAttention breaks the KV cache into pages.',
            'Flash is lossless; Paged mainly improves memory use.',
          ],
          scene: {
            kind: 'compare',
            left: {
              title: 'FlashAttention',
              tone: 'yellow',
              items: [
                'Hand-fused kernel per GPU',
                'Keeps intermediates on chip',
                'Cuts memory reads and writes',
                'Best for prefill and video',
              ],
            },
            right: {
              title: 'PagedAttention',
              tone: 'sage',
              items: [
                'KV cache split into pages',
                'Lookup table joins the pages',
                'Uses fragmented memory well',
                'Reduces duplication and waste',
              ],
            },
            caption: 'FlashAttention speeds up the calculation. PagedAttention makes the stored context easier to place and share. Production engines use both.',
          },
        },
        {
          kind: 'Recap',
          title: 'New algorithms trade exactness for scale',
          body: [
            'FlashAttention and PagedAttention keep exact attention, so they mainly change implementation and memory layout. A second path changes the algorithm itself. Sliding window attention lets each token read only the last w tokens, cutting cost from N squared to N times w, with w often 8K to 32K.',
            'Gated, linear, compressed, and multi-latent attention approximate attention in different ways. Mamba replaces self-attention with a recurrent state update and scales linearly, and hybrid models mix both block types. Some quality is traded for far better scaling, so test each change against product evals.',
          ],
          points: [
            'Sliding window attention reads only a recent window.',
            'Gated, linear, compressed, and multi-latent variants approximate attention.',
            'Mamba and hybrids replace attention with linear-time state updates.',
          ],
          callout: {
            tone: 'warning',
            title: 'Small attention errors compound',
            text: 'Every decode token reads earlier attention results, so a small approximation error can grow over a long generation. Validate quality, not only speed.',
          },
          scene: {
            kind: 'compare',
            left: {
              title: 'Exact attention',
              tone: 'sage',
              items: [
                'Full N × N score matrix',
                'FlashAttention: same math, fewer memory trips',
                'PagedAttention: exact math, paged KV cache',
              ],
            },
            right: {
              title: 'Structured or approximate',
              tone: 'lilac',
              items: [
                'Sliding window: O(N × w)',
                'Gated, linear, compressed, or multi-latent',
                'Mamba and hybrid linear-time blocks',
              ],
            },
            caption: 'Exact optimizations should be your first step. Algorithmic changes can unlock longer context, but they need careful quality checks.',
          },
        },
      ],
    },
  ],
};

export default chapter;
