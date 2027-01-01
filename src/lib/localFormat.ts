import { spokenMathToLaTeX, isLikelyMathExpression } from "./mathVoice";

/** Rule-based answer formatting: spoken layout commands and maths, fully on-device. */
export function formatAnswerLocally(text: string): string {
  let coreContent = text;
  const uiCommands: string[] = [];

  // 1. LOCAL RULE-BASED INTENT PARSER (Zero latency, 100% resilient to 503/network spikes)
  // Handles spoken UI meta-commands like "print the answer in the next line", "new line", "new paragraph", "correct spelling"
  const newLinePattern = /\b(?:please\s+)?(?:print\s+(?:the\s+)?(?:answer|result|text)?\s*(?:in|on)?\s*(?:the\s+)?(?:next|new)\s+line|go\s+to\s+(?:the\s+)?(?:next|new)\s+line|print\s+(?:in|on)\s+(?:the\s+)?(?:next|new)\s+line|(?:on\s+a\s+)?new\s+line|next\s+line)\b/gi;
  if (newLinePattern.test(coreContent)) {
    uiCommands.push("next line");
    coreContent = coreContent.replace(newLinePattern, "").trim();
  }

  const newParagraphPattern = /\b(?:please\s+)?(?:start\s+(?:a\s+)?new\s+paragraph|next\s+paragraph|new\s+paragraph)\b/gi;
  if (newParagraphPattern.test(coreContent)) {
    uiCommands.push("new paragraph");
    coreContent = coreContent.replace(newParagraphPattern, "").trim();
  }

  const spellingPattern = /\b(?:please\s+)?(?:correct\s+(?:the\s+)?spelling|check\s+spelling)\b/gi;
  if (spellingPattern.test(coreContent)) {
    uiCommands.push("correct spelling");
    coreContent = coreContent.replace(spellingPattern, "").trim();
  }

  // Normalize multiple spaces or dangling punctuation from command removal
  coreContent = coreContent.replace(/\s{2,}/g, " ").trim();
  if (!coreContent) {
    coreContent = text; // safety fallback
  }

  const applyUiCommands = (baseText: string) => {
    let result = baseText;
    uiCommands.forEach((cmd) => {
      const c = cmd.toLowerCase();
      if (c.includes("next line") || c.includes("new line")) {
        if (!result.endsWith("\n")) result += "\n";
      } else if (c.includes("new paragraph")) {
        if (!result.endsWith("\n\n")) result += "\n\n";
      }
    });

    // If baseText contains math keywords without LaTeX delimiters, enhance with local math converter
    if (!result.includes("$") && isLikelyMathExpression(result)) {
      const converted = spokenMathToLaTeX(result);
      if (converted.latex) {
        result = `$$${converted.latex}$$`;
      }
    }

    return result;
  };

  return applyUiCommands(coreContent);
}
