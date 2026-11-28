<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script>try{document.documentElement.dataset.theme=localStorage.getItem("theme")==="dark"?"dark":"light"}catch(e){}</script>
<title>Debug Foundry: systems concepts, slowly enough to follow</title>
<meta name="description" content="A guided path through hard systems concepts. Each chapter is a small simulation: turn it, pause it, step through it.">
<meta property="og:title" content="Debug Foundry">
<meta property="og:description" content="Systems concepts, slowly enough to follow.">
<meta property="og:image" content="/og/cover.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Ccircle cx='12' cy='12' r='9' fill='%232f5fb3'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Patrick+Hand&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/style.css">
</head>
<body>
<header class="site-head">
  <a class="mark" href="/">Debug Foundry</a>
  <nav class="site-nav" aria-label="Main">
    <button class="theme-toggle" type="button" aria-label="Switch between light and dark theme">
      <svg class="icon sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5 5l1.8 1.8M17.2 17.2 19 19M19 5l-1.8 1.8M6.8 17.2 5 19"/></svg>
      <svg class="icon moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z"/></svg>
    </button>
  </nav>
</header>

<main class="page">
  <section class="hero">
    <h1>Systems concepts, <em>slowly enough</em> to follow.</h1>
    <p class="sub">Small interactive simulations in a guided order. Pick a path, start at step one, and let each chapter earn the next.</p>
  </section>

  <nav class="path-nav" aria-label="Jump to a path">
    <a href="#llm-inference">LLM inference</a>
    <a href="#system-design">System design</a>
    <a href="#cpp-memory">C++: memory</a>
    <a href="#cpp-machine">C++: machine</a>
    <a href="#agents">Agents</a>
  </nav>

  <div class="paths">

    <section class="path" id="llm-inference" aria-label="LLM inference path">
      <div class="path-head">
        <h2>LLM inference</h2>
        <p class="path-line">Why a model is slow to answer, and the ten tricks that fixed it.</p>
        <a class="start-here" href="/transformer-explained/">Start here →</a>
      </div>
      <ol class="route">
        <li class="stop"><a class="stop-link" href="/transformer-explained/"><span class="tx"><span class="nm">The transformer, explained</span><span class="ln">Ten interactive steps through the whole model, from tokens to a finished answer.</span></span></a></li>
        <li class="stop"><a class="stop-link" href="/flash-attention/"><span class="tx"><span class="nm">FlashAttention</span><span class="ln">Watch attention drop its biggest memory bill, tile by tile.</span></span></a></li>
        <li class="stop"><a class="stop-link" href="/kv-cache/"><span class="tx"><span class="nm">The KV cache</span><span class="ln">Watch one new token meet the whole past, without re-reading it.</span></span></a></li>
        <li class="stop"><a class="stop-link" href="/quantization/"><span class="tx"><span class="nm">Quantization</span><span class="ln">Watch a model's weights shrink from 16 bits to 4, and see what it costs.</span></span></a></li>
        <li class="stop"><a class="stop-link" href="/continuous-batching/"><span class="tx"><span class="nm">Continuous batching</span><span class="ln">Watch the GPU idle between requests, then fill every gap.</span></span></a></li>
        <li class="stop"><a class="stop-link" href="/speculative-decoding/"><span class="tx"><span class="nm">Speculative decoding</span><span class="ln">Watch a small model guess ahead and a big model check four guesses at once.</span></span></a></li>
        <li class="stop"><a class="stop-link" href="/attention-variants/"><span class="tx"><span class="nm">Attention variants: GQA &amp; MLA</span><span class="ln">Watch eight heads give up their private copies of the past.</span></span></a></li>
        <li class="stop"><a class="stop-link" href="/tokenizer/"><span class="tx"><span class="nm">The tokenizer</span><span class="ln">Watch a sentence merge into tiles, and tiles become the ids a model sees.</span></span></a></li>
        <li class="stop"><a class="stop-link" href="/sampling/"><span class="tx"><span class="nm">Sampling &amp; temperature</span><span class="ln">Watch raw scores become shares, temperature reshape them, and one drawn number pick the token.</span></span></a></li>
        <li class="stop"><a class="stop-link" href="/moe/"><span class="tx"><span class="nm">MoE routing</span><span class="ln">Watch one token visit only the experts it needs: a router scores, a top-2 gate opens, the rest stay dark.</span></span></a></li>
        <li class="stop"><a class="stop-link" href="/long-context/"><span class="tx"><span class="nm">Long context</span><span class="ln">Watch a prompt outgrow the model twice. Positions run out, then memory does, and a rotation trick plus a ring of devices open both doors.</span></span></a></li>
      </ol>
    </section>

    <section class="path" id="system-design" aria-label="System design path">
      <div class="path-head">
        <h2>System design</h2>
        <p class="path-line">One server is never enough. The standard moves, in the order they earn each other.</p>
        <a class="start-here" href="/dispatch/">Start here →</a>
      </div>
      <ol class="route">
        <li class="stop"><a class="stop-link" href="/dispatch/"><span class="tx"><span class="nm">Dispatch</span><span class="ln">Follow one web request from a typed name to a finished page: DNS, TCP, TLS, the load balancer, and the reply home.</span></span></a></li>
        <li class="stop"><a class="stop-link" href="/load-balancer/"><span class="tx"><span class="nm">Load balancer</span><span class="ln">Watch requests queue behind one server, then spread across three, and route around a failure.</span></span></a></li>
        <li class="stop"><a class="stop-link" href="/caching/"><span class="tx"><span class="nm">Caching</span><span class="ln">Watch a miss fill the cache, hits answer in a blink, and a stale copy expire and refetch.</span></span></a></li>
        <li class="stop"><a class="stop-link" href="/cdn/"><span class="tx"><span class="nm">CDN</span><span class="ln">Watch an edge cache miss once to the origin, then serve its region's hits, while a second region stays cold until its own first ask.</span></span></a></li>
        <li class="stop"><a class="stop-link" href="/replication/"><span class="tx"><span class="nm">Database replication</span><span class="ln">Watch a write stream from the primary to the replicas, reads spread out, and one quick read arrive before the copy does.</span></span></a></li>
        <li class="stop"><a class="stop-link" href="/sharding/"><span class="tx"><span class="nm">Sharding</span><span class="ln">Watch one database split into three slices by key, writes and reads route to their own shard, and one celebrity key defeat the whole split.</span></span></a></li>
        <li class="stop"><a class="stop-link" href="/queues/"><span class="tx"><span class="nm">Message queues</span><span class="ln">Watch a slow request become a job, a burst turn into a backlog instead of an outage, a crashed worker's job come back, and the duplicate get caught.</span></span></a></li>
        <li class="stop"><a class="stop-link" href="/consistent-hashing/"><span class="tx"><span class="nm">Consistent hashing</span><span class="ln">Watch mod-N scatter every key when a server dies, then a hash ring move only one slice, and virtual nodes even the slices out.</span></span></a></li>
      </ol>
    </section>

    <section class="path" id="cpp-memory" aria-label="C++ path: owning your memory">
      <div class="path-head">
        <h2>C++: owning your memory</h2>
        <p class="path-line">Where values live, who owns them, and how they move without copying: five C++ stops and one Rust stop, where a checker enforces the same idea before the program runs.</p>
        <a class="start-here" href="/stack-and-heap/">Start here →</a>
      </div>
      <ol class="route">
        <li class="stop"><a class="stop-link" href="/stack-and-heap/"><span class="tx"><span class="nm">The stack and the heap</span><span class="ln">Watch a local die at the closing brace while an owned block survives the function that made it.</span></span></a></li>
        <li class="stop"><a class="stop-link" href="/smart-pointers/"><span class="tx"><span class="nm">Smart pointers</span><span class="ln">Watch C++ memory free itself, owner by owner.</span></span></a></li>
        <li class="stop"><a class="stop-link" href="/raii/"><span class="tx"><span class="nm">RAII beyond memory</span><span class="ln">Watch a mutex leak on the early return, then watch one small object release it on every way out.</span></span></a></li>
        <li class="stop"><a class="stop-link" href="/move-semantics/"><span class="tx"><span class="nm">Move semantics</span><span class="ln">Watch a copy double a heap block, then watch the same block change owners without duplicating a byte.</span></span></a></li>
        <li class="stop"><a class="stop-link" href="/borrow-room/"><span class="tx"><span class="nm">Borrow Room: ownership</span><span class="ln">Watch hello change owners, a borrow end at its last use, and Rust say no before the program runs.</span></span></a></li>
        <li class="stop"><a class="stop-link" href="/copy-elision-rvo/"><span class="tx"><span class="nm">Copy elision &amp; RVO</span><span class="ln">The copies that silently disappear.</span></span></a></li>
        <li class="stop tbd"><span class="stop-link"><span class="tx"><span class="nm">Object lifetime &amp; UB</span><span class="ln">Where "it worked on my machine" comes from.</span></span><span class="tag-tbd">in the works</span></span></li>
        <li class="stop tbd"><span class="stop-link"><span class="tx"><span class="nm">Allocators &amp; arenas</span><span class="ln">The garden behind the heap.</span></span><span class="tag-tbd">in the works</span></span></li>
      </ol>
    </section>

    <section class="path" id="cpp-machine" aria-label="C++ path: the machine">
      <div class="path-head">
        <h2>C++: the machine</h2>
        <p class="path-line">What the hardware really does with your code.</p>
        <span class="start-here soon">First chapter in the works</span>
      </div>
      <ol class="route">
        <li class="stop tbd"><span class="stop-link"><span class="tx"><span class="nm">Branch prediction &amp; cache-friendly code</span><span class="ln">The machine under big-O.</span></span><span class="tag-tbd">in the works</span></span></li>
        <li class="stop tbd"><span class="stop-link"><span class="tx"><span class="nm">SIMD</span><span class="ln">One instruction, eight lanes: the speedup hiding inside one core.</span></span><span class="tag-tbd">in the works</span></span></li>
        <li class="stop tbd"><span class="stop-link"><span class="tx"><span class="nm">The memory model &amp; atomics</span><span class="ln">What one thread is allowed to see. The hardest chapter in the plan.</span></span><span class="tag-tbd">in the works</span></span></li>
      </ol>
    </section>

    <section class="path" id="agents" aria-label="Agents path">
      <div class="path-head">
        <h2>Agents that act</h2>
        <p class="path-line">Models that observe, decide, and do.</p>
        <span class="start-here soon">First chapter in the works</span>
      </div>
      <ol class="route">
        <li class="stop tbd"><span class="stop-link"><span class="tx"><span class="nm">The agent loop</span><span class="ln">Observe, think, act, repeat.</span></span><span class="tag-tbd">in the works</span></span></li>
        <li class="stop tbd"><span class="stop-link"><span class="tx"><span class="nm">Tool calling &amp; structured output</span><span class="ln">The model hands back a plan, not prose.</span></span><span class="tag-tbd">in the works</span></span></li>
        <li class="stop tbd"><span class="stop-link"><span class="tx"><span class="nm">Context engineering</span><span class="ln">What fits in the window, and what to drop.</span></span><span class="tag-tbd">in the works</span></span></li>
      </ol>
    </section>

  </div>
</main>

<script type="module">
  import { wireThemeToggle } from "./assets/df-chapter.js";
  wireThemeToggle();
</script>
</body>
</html>

