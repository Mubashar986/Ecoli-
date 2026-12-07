/**
 * Converts Markdown + LaTeX STEM prose into clean, natural spoken text
 * so TTS engines don't read raw asterisks, backslashes, or braces aloud.
 */
export function toSpokenStemText(raw: string): string {
  let text = String(raw || "");

  // Remove fenced code blocks (keep a short cue)
  text = text.replace(/```[\s\S]*?```/g, " Look at the interactive visual on your screen. ");

  // Convert common LaTeX math into spoken phrases
  text = text
    .replace(/\$\$([\s\S]*?)\$\$/g, (_, eq) => ` ${latexToSpeech(eq)} `)
    .replace(/\$([^$\n]+)\$/g, (_, eq) => ` ${latexToSpeech(eq)} `)
    .replace(/\\\[([\s\S]*?)\\\]/g, (_, eq) => ` ${latexToSpeech(eq)} `)
    .replace(/\\\(([^)]+)\\\)/g, (_, eq) => ` ${latexToSpeech(eq)} `);

  // Strip Markdown links [label](url) -> label
  text = text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
  // Strip Markdown formatting symbols
  text = text.replace(/[#*_`~>|]/g, " ");
  // Collapse whitespace
  text = text.replace(/\s+/g, " ").trim();

  return text;
}

function latexToSpeech(eq: string): string {
  return eq
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, "$1 divided by $2")
    .replace(/\\sqrt\{([^}]+)\}/g, "square root of $1")
    .replace(/\\vec\{([^}]+)\}/g, "vector $1")
    .replace(/\\cdot/g, " times ")
    .replace(/\\times/g, " times ")
    .replace(/\\pi/g, " pi ")
    .replace(/\\theta/g, " theta ")
    .replace(/\\lambda/g, " lambda ")
    .replace(/\\Delta/g, " delta ")
    .replace(/\\alpha/g, " alpha ")
    .replace(/\\beta/g, " beta ")
    .replace(/\\omega/g, " omega ")
    .replace(/\\infty/g, " infinity ")
    .replace(/\\le/g, " less than or equal to ")
    .replace(/\\ge/g, " greater than or equal to ")
    .replace(/\\neq/g, " not equal to ")
    .replace(/\\approx/g, " approximately ")
    .replace(/\^2\b/g, " squared ")
    .replace(/\^3\b/g, " cubed ")
    .replace(/\^\{([^}]+)\}/g, " to the power of $1 ")
    .replace(/_\{([^}]+)\}/g, " $1 ")
    .replace(/_/g, " ")
    .replace(/°/g, " degrees ")
    .replace(/\\[a-zA-Z]+/g, " ")
    .replace(/[{}]/g, " ")
    .replace(/=/g, " equals ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Splits spoken text into natural sentence chunks (supports English, Hindi/Devanagari ।,
 * and Urdu/Arabic/Sindhi ؟ / ۔ sentence boundaries) for low-TTFA streaming TTS.
 */
export function splitSpokenSentences(text: string): string[] {
  const cleaned = toSpokenStemText(text);
  if (!cleaned) return [];
  const rawParts = cleaned
    .split(/(?<=[.!?।۔؟])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  // Merge tiny fragments so TTS cadence stays natural
  const merged: string[] = [];
  for (const part of rawParts) {
    if (merged.length > 0 && merged[merged.length - 1].length < 24) {
      merged[merged.length - 1] = `${merged[merged.length - 1]} ${part}`;
    } else {
      merged.push(part);
    }
  }
  return merged;
}

/**
 * Converts spoken STEM/math dictation (e.g. "F equals G m1 m2 over r squared",
 * "y equals x squared minus 4 x plus 3", "square root of L over g") into
 * live KaTeX LaTeX so students see their voice snap into formatted equations.
 */
export function spokenToLatex(spoken: string): string | null {
  const raw = String(spoken || "").trim();
  if (!raw || raw.length > 180) return null;

  const hasMathCue =
    /\b(equals|equal to|squared|cubed|over|divided by|square root|integral|derivative|sine|cosine|theta|pi|plus|minus|times|power of)\b/i.test(
      raw
    ) || /[=+\-*/^]/.test(raw);
  if (!hasMathCue) return null;

  let expr = raw
    .replace(/^(plot|graph|equation|formula|write|calculate|solve)\s+(of\s+|for\s+)?/i, "")
    .replace(/\b(is equal to|equals|equal to)\b/gi, " = ")
    .replace(/\bplus\b/gi, " + ")
    .replace(/\bminus\b/gi, " - ")
    .replace(/\b(times|multiplied by|into)\b/gi, " \\cdot ")
    .replace(/\bpi\b/gi, "\\pi")
    .replace(/\btheta\b/gi, "\\theta")
    .replace(/\blambda\b/gi, "\\lambda")
    .replace(/\bdelta\b/gi, "\\Delta")
    .replace(/\binfinity\b/gi, "\\infty")
    .replace(/\bsine of\s+([a-z0-9\\]+)/gi, "\\sin($1)")
    .replace(/\bcosine of\s+([a-z0-9\\]+)/gi, "\\cos($1)")
    .replace(/\bintegral of\s+(.+?)\s+d([a-z])\b/gi, "\\int $1\\,d$2")
    .replace(/\bsquare root of\s+([a-z0-9\s\\/\-+]+?)(?=$|\s+(?:equals|=|\+|\-))/gi, "\\sqrt{$1}")
    .replace(/\b([a-zA-Z0-9])\s+squared\b/gi, "$1^2")
    .replace(/\b([a-zA-Z0-9])\s+cubed\b/gi, "$1^3")
    .replace(/\b([a-zA-Z0-9])\s+to the power of\s+([a-zA-Z0-9]+)\b/gi, "$1^{$2}")
    .replace(/\b([a-zA-Z])(\d)\b/g, "$1_$2")
    .replace(/\s+/g, " ")
    .trim();

  // Convert "A over B" or "A divided by B" to \frac{A}{B}
  expr = expr.replace(
    /([a-zA-Z0-9\\_{}^]+(?:\s+[a-zA-Z0-9\\_{}^]+){0,2})\s+(?:over|divided by)\s+([a-zA-Z0-9\\_{}^]+)/gi,
    "\\frac{$1}{$2}"
  );

  // Only return if it actually looks like a mathematical expression
  if (!/[=^_\\+\-*/]/.test(expr)) return null;
  return expr;
}

