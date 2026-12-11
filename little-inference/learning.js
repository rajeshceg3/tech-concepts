export const beats = [
  {
    id: "tokenize",
    name: "Text becomes numbered pieces",
    question: "Can a model calculate directly with these letters?",
    choices: [
      "First turn the text into numbered pieces.",
      "It reads the letters like a person.",
      "It needs a finished answer first.",
    ],
    answer: 0,
    feedback: [
      "Yes. A tokenizer splits text into pieces called tokens and looks up a number for each.",
      "A model calculates with numbers. A tokenizer first turns the text into numbered pieces called tokens.",
      "Only the input is needed to start. A tokenizer first turns its text into numbered pieces called tokens.",
    ],
    copy: "A tokenizer makes tokens: pieces of text, each with an ID number. These two pieces are an illustrative split, not a real tokenizer result.",
    more: "Why numbers? The model calculates with arrays of numbers, not printed letters. A learned lookup turns each token ID into a vector, a list of numbers. Tokens may be words, parts of words or bytes. Our two-token toy omits special tokens and uses no real vocabulary IDs.",
    tag: "Tokenized input",
    part: 0,
  },
  {
    id: "prefill",
    name: "Work through the whole prompt",
    question: "Before the first new token, what must the model process?",
    choices: [
      "Only an empty answer.",
      "The input tokens, in their order.",
      "Every possible future sentence.",
    ],
    answer: 1,
    feedback: [
      "The input comes first. The model processes its tokens before it can score a continuation.",
      "Yes. This first pass over the prompt is called prefill. It also saves work needed for later tokens.",
      "The model does not build every possible sentence. It processes the prompt and scores the next token.",
    ],
    copy: "Prefill processes all input tokens. Each layer uses fixed learned numbers (weights) and saves keys and values (KV): lists it will reuse. The last position scores the first new token.",
    more: "Why a whole-prompt pass? Each position needs context from itself and earlier positions, never future positions. Attention is the calculation that mixes information from allowed positions. Each layer saves two lists per position, its keys and values, for later reuse. That saved work is the KV cache. The layers and two cache columns here are a schematic, not a hardware layout.",
    tag: "Prompt pass + saved work",
    part: 1,
  },
  {
    id: "sample",
    name: "Choose the first new token",
    question: "Must the token with the largest chance always win?",
    choices: [
      "Yes, every generation method does that.",
      "No. Sampling can choose another allowed token.",
      "The model writes all candidates at once.",
    ],
    answer: 1,
    feedback: [
      "Greedy choice takes the largest score. Sampling instead draws using the probabilities, so another token can win.",
      "Right. Sampling draws from the probabilities. A larger chance is not a guarantee.",
      "Only one token is appended in this ordinary generation loop. The other candidates remain unchosen.",
    ],
    copy: 'The scores, called logits, become probabilities: chances that add to 100%. Our toy sampling draw picks "slept", not the largest candidate. Append that one token to the text.',
    more: "Why choose? A model supplies scores called logits, not a finished sentence. Softmax turns them into probabilities. Greedy choice takes the largest; sampling draws according to the distribution. Here 60%, 30%, 10% and the fixed draw 0.72 are invented teaching values. They are not model confidence or factual truth. Real vocabularies have many more candidates.",
    tag: "One token chosen",
    part: 3,
  },
  {
    id: "decode",
    name: "Reuse old work. Process the new token.",
    question: "Must the next pass rebuild every earlier key and value?",
    choices: [
      "Yes, even though they were saved.",
      "No. Reuse the saved keys and values.",
      "No calculation is needed anymore.",
    ],
    answer: 1,
    feedback: [
      "The compatible earlier keys and values were saved during prefill. Reusing them avoids rebuilding those same lists.",
      "Yes. The new token is processed through the layers while attention uses the saved earlier keys and values.",
      "Reuse saves some work, not all work. The new token still passes through the model, and attention still reads earlier keys and values.",
    ],
    copy: 'Decode processes the new "slept" token. Attention, the calculation that mixes context, reads the saved keys and values. Add this token\'s new keys and values to the cache, then score another token.',
    more: "Why keep a KV cache? It avoids recomputing the old key and value projections at every step. Each layer keeps its own cache. It is not the model weights, earlier queries or an entire attention matrix. The new query still attends to the allowed saved keys and values. This takes work and cache memory; it is not constant-time generation. Reuse requires an unchanged compatible prefix.",
    tag: "Cache reused, then extended",
    part: 2,
  },
  {
    id: "repeat",
    name: "One choice becomes the next input",
    question: "Does producing a reply change the learned weights?",
    choices: [
      "Yes. Every reply retrains them.",
      "No. The token sequence and cache change.",
      "Only when a sampled token is surprising.",
    ],
    answer: 1,
    feedback: [
      "Ordinary inference does not retrain the model. The sequence and temporary cache grow, while learned weights stay fixed.",
      "Exactly. Decode, choose, append, repeat. The weights stay fixed during this inference run.",
      "Sampling changes the selected continuation, not the learned weights. Training is a different process.",
    ],
    copy: "Choose another token, append it, and repeat decode. Stop on an end token or a length limit. This is inference: using learned weights, not training them.",
    more: "Why a loop? In ordinary autoregressive generation, each newly chosen token becomes input for the next pass. Prefill already produced the first new-token scores; decode produces later ones. We stop our toy after two output tokens. Real systems may use batching, sliding windows, prefix reuse or speculative decoding. None is simulated here. This browser runs no language model and sends no prompt to a server.",
    tag: "The growing reply",
    part: 4,
  },
];
export const parts = [
  {
    name: "Tokenized input",
    copy: "Text pieces paired with ID numbers. Our split and IDs are illustrative. The model receives numerical representations, not paper tiles.",
  },
  {
    name: "Model layers",
    copy: "A schematic stack of calculations using learned weights. In ordinary inference these weights do not change. This is not a GPU or a physical machine.",
  },
  {
    name: "Saved keys and values (KV cache)",
    copy: "Saved keys and values for earlier positions, separately for each attention layer. Reuse saves repeated calculations but uses memory. It is not stored chat memory or updated weights.",
  },
  {
    name: "Candidate probabilities",
    copy: "One next-token distribution. The toy candidates and probabilities are invented to explain selection, not measured outputs from a model.",
  },
  {
    name: "Growing reply",
    copy: "Only the chosen token is appended. It becomes the input to the next decode pass. Stop on an end token or a length limit.",
  },
];
export const transfer = {
  question:
    "If you change an earlier input token, can you blindly reuse the old cache?",
  choices: [
    "Yes, the old numbers always work.",
    "No, the changed prefix needs compatible recomputation.",
    "Yes, because the cache is the model weights.",
  ],
  answer: 1,
  feedback: [
    "The cached work depends on its prefix. Changed input can make later cached states invalid.",
    "Right. Cache reuse is tied to the compatible unchanged prefix, not just a matching length.",
    "The cache holds temporary keys and values, not learned weights. A changed prefix can invalidate its cached work.",
  ],
};
export const initial = () => ({
  phase: "orient",
  beat: 0,
  answers: Array(beats.length).fill(null),
  transfer: null,
});
export function reduce(s, a) {
  if (a.type === "reset") return initial();
  if (a.type === "start" && s.phase === "orient")
    return { ...s, phase: "predict" };
  if (
    a.type === "answer" &&
    s.phase === "predict" &&
    Number.isInteger(a.choice) &&
    a.choice >= 0 &&
    a.choice < 3
  ) {
    const answers = s.answers.slice();
    answers[s.beat] = a.choice;
    return { ...s, answers, phase: "feedback" };
  }
  if (a.type === "move" && ["predict", "feedback"].includes(s.phase))
    return { ...s, phase: "moving" };
  if (a.type === "settle" && s.phase === "moving")
    return { ...s, phase: "held" };
  if (a.type === "next" && s.phase === "held")
    return s.beat === beats.length - 1
      ? { ...s, phase: "transfer" }
      : { ...s, beat: s.beat + 1, phase: "predict" };
  if (
    a.type === "transfer" &&
    s.phase === "transfer" &&
    Number.isInteger(a.choice) &&
    a.choice >= 0 &&
    a.choice < 3
  )
    return { ...s, phase: "transferFeedback", transfer: a.choice };
  if (a.type === "finish" && ["transfer", "transferFeedback"].includes(s.phase))
    return { ...s, phase: "takeaway" };
  if (a.type === "previous" && s.phase !== "moving")
    return s.phase === "orient"
      ? s
      : ["transfer", "transferFeedback", "takeaway"].includes(s.phase)
        ? { ...s, beat: beats.length - 1, phase: "held" }
        : s.phase === "held"
          ? { ...s, phase: "predict" }
          : s.beat > 0
            ? { ...s, beat: s.beat - 1, phase: "held" }
            : { ...s, phase: "orient" };
  return s;
}
export const toy = Object.freeze({
  pieces: ["The", " cat"],
  ids: [11, 24],
  first: [
    { text: " sat", p: 0.6 },
    { text: " slept", p: 0.3 },
    { text: " ran", p: 0.1 },
  ],
  draw: 0.72,
  second: [
    { text: ".", p: 0.7 },
    { text: " soundly", p: 0.2 },
    { text: " outside", p: 0.1 },
  ],
});
export function choose(candidates, draw) {
  if (!Number.isFinite(draw) || draw < 0 || draw >= 1)
    throw Error("Draw must be in [0,1)");
  const total = candidates.reduce((a, c) => a + c.p, 0);
  if (Math.abs(total - 1) > 1e-9) throw Error("Probabilities must sum to one");
  let sum = 0;
  for (let i = 0; i < candidates.length; i++) {
    sum += candidates[i].p;
    if (draw < sum) return i;
  }
  return candidates.length - 1;
}
