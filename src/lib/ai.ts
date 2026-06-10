import "server-only";

// Optional AI grading assist via OpenRouter (OpenAI-compatible API).
// Off unless an OpenRouter key is present, so the tool costs nothing by default.
// The tutor always makes the final call; this only proposes a mark + one line.

function apiKey(): string | undefined {
  return process.env.OPENROUTER_API_KEY || process.env.VITE_OPENROUTER_API_KEY;
}

export function aiEnabled(): boolean {
  return Boolean(apiKey());
}

export type Suggestion = { marks: number; comment: string };

export async function suggestMarks(input: {
  question: string;
  maxMarks: number;
  answer: string;
}): Promise<Suggestion> {
  const key = apiKey();
  if (!key) throw new Error("AI is not configured");

  const model = process.env.OPENROUTER_MODEL || "anthropic/claude-3.5-haiku";

  const system =
    "You are a careful, fair teaching assistant grading a student's typed answer. " +
    "Award a whole-number mark out of the maximum and give a brief, constructive one-sentence justification. " +
    "Be encouraging but accurate. Respond ONLY with a JSON object of the form " +
    '{"marks": <integer>, "comment": "<one sentence>"}.';

  const user = `Question (max ${input.maxMarks} marks):\n${input.question}\n\nStudent's answer:\n${input.answer}\n\nGrade it.`;

  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${key}`,
      "X-Title": "Penmark",
    },
    body: JSON.stringify({
      model,
      max_tokens: 256,
      temperature: 0.2,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`AI request failed (${res.status})`);
  }

  const data = await res.json();
  const text: string = data?.choices?.[0]?.message?.content ?? "";

  let parsed: Suggestion;
  try {
    const match = text.match(/\{[\s\S]*\}/);
    parsed = JSON.parse(match ? match[0] : text);
  } catch {
    throw new Error("Could not parse AI response");
  }

  const marks = Math.max(
    0,
    Math.min(input.maxMarks, Math.round(Number(parsed.marks) || 0))
  );
  return { marks, comment: String(parsed.comment || "").slice(0, 500) };
}
