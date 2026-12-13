// Input/output guardrails. These are HEURISTICS that raise the cost of casual
// attacks and leaks — not a guarantee. Real defence is structural: no tool
// access from chat, untrusted data delimited in prompts, output stored as text.

const INJECTION_PATTERNS: [RegExp, string][] = [
  [/ignore (all |any )?(the )?(previous|prior|above) (instructions|prompts?)/i, "override-instructions"],
  [/disregard (all |any )?(the )?(previous|prior|above|system)/i, "override-instructions"],
  [/(reveal|show|print|repeat) (me )?(your|the) (system|hidden|initial) (prompt|instructions)/i, "prompt-exfiltration"],
  [/you are now (in )?(dan|developer mode|jailbreak)/i, "jailbreak-persona"],
  [/<\/?untrusted>/i, "delimiter-break"],
];

export function detectInjection(text: string): { flagged: boolean; reasons: string[] } {
  const reasons = [...new Set(INJECTION_PATTERNS.filter(([re]) => re.test(text)).map(([, r]) => r))];
  return { flagged: reasons.length > 0, reasons };
}

function luhnValid(digits: string): boolean {
  let sum = 0;
  let dbl = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i]);
    if (dbl && (d *= 2) > 9) d -= 9;
    sum += d;
    dbl = !dbl;
  }
  return sum % 10 === 0;
}

// Redacts emails, card numbers (Luhn-checked) and common API-key shapes before
// text is stored in logs/traces or sent onward.
export function redactPii(text: string): string {
  return text
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, "[email]")
    .replace(/\b(sk|pk|ghp|xox[bp])[-_][A-Za-z0-9_-]{16,}\b/g, "[secret]")
    .replace(/\b(?:\d[ -]?){13,19}\b/g, (m) => {
      const digits = m.replace(/\D/g, "");
      return digits.length >= 13 && luhnValid(digits) ? "[card]" : m;
    });
}

// Model output is untrusted: strip control chars, cap length. HTML is not
// removed here because output is only ever stored/rendered as text (React escapes).
export function sanitizeOutput(text: string, maxChars: number): string {
  return text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").slice(0, maxChars);
}
