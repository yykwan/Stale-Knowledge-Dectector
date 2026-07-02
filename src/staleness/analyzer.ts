import { StalenessAnalysis, StalenessSignal } from "../types.js";
import {
  isCodeFile,
  isExampleFile,
  isKnowledgeFile,
  isOpsOrEnvFile
} from "./patterns.js";

function clampScore(score: number): number {
  return Math.max(0, Math.min(100, Math.round(score)));
}

function confidenceFromScore(score: number): "low" | "medium" | "high" {
  if (score >= 70) {
    return "high";
  }
  if (score >= 45) {
    return "medium";
  }
  return "low";
}

function pushSignal(signals: StalenessSignal[], signal: StalenessSignal): void {
  signals.push(signal);
}

export function analyzeStaleness(changedFiles: string[]): StalenessAnalysis {
  const uniqueFiles = Array.from(new Set(changedFiles.filter(Boolean)));
  const codeFilesChanged = uniqueFiles.filter(isCodeFile);
  const knowledgeFilesChanged = uniqueFiles.filter(isKnowledgeFile);
  const opsFilesChanged = uniqueFiles.filter(isOpsOrEnvFile);
  const exampleFilesChanged = uniqueFiles.filter(isExampleFile);

  const signals: StalenessSignal[] = [];
  let score = 0;

  const codeCount = codeFilesChanged.length;
  const knowledgeCount = knowledgeFilesChanged.length;

  if (codeCount >= 3 && knowledgeCount === 0) {
    const weight = Math.min(40, 16 + codeCount * 2);
    score += weight;
    pushSignal(signals, {
      id: "code_without_knowledge_update",
      description:
        "Code changed but no documentation or knowledge files were updated.",
      weight,
      evidence: codeFilesChanged.slice(0, 8)
    });
  }

  if (codeCount >= 10 && knowledgeCount <= 1) {
    const weight = 18;
    score += weight;
    pushSignal(signals, {
      id: "large_code_change",
      description:
        "Large code change detected with little or no matching documentation updates.",
      weight,
      evidence: [
        `code files changed: ${codeCount}`,
        `knowledge files changed: ${knowledgeCount}`
      ]
    });
  }

  if (opsFilesChanged.length > 0) {
    const setupTouched = knowledgeFilesChanged.some((f) =>
      /(setup|development|readme|troubleshooting)/i.test(f)
    );
    if (!setupTouched) {
      const weight = Math.min(20, 10 + opsFilesChanged.length * 2);
      score += weight;
      pushSignal(signals, {
        id: "env_or_dependency_changed",
        description:
          "Environment/dependency files changed without setup instruction updates.",
        weight,
        evidence: opsFilesChanged.slice(0, 8)
      });
    }
  }

  if (codeCount > 0 && exampleFilesChanged.length === 0) {
    const likelyApiChange = codeFilesChanged.some((f) =>
      /(api|controller|routes?|client|sdk|public|interface)/i.test(f)
    );
    if (likelyApiChange) {
      const weight = 14;
      score += weight;
      pushSignal(signals, {
        id: "api_change_without_examples",
        description:
          "Potential API-facing changes were made but examples were not updated.",
        weight,
        evidence: codeFilesChanged
          .filter((f) => /(api|controller|routes?|client|sdk|public|interface)/i.test(f))
          .slice(0, 6)
      });
    }
  }

  if (knowledgeCount > 0 && codeCount === 0) {
    score = Math.max(0, score - 20);
    pushSignal(signals, {
      id: "knowledge_only_change",
      description: "Only documentation/knowledge files changed; stale risk reduced.",
      weight: -20,
      evidence: knowledgeFilesChanged.slice(0, 8)
    });
  }

  const finalScore = clampScore(score);
  const confidence = confidenceFromScore(finalScore);
  const summary =
    finalScore >= 70
      ? "High likelihood that repository knowledge may be stale."
      : finalScore >= 45
      ? "Moderate likelihood of stale knowledge mismatch."
      : "Low likelihood of stale knowledge mismatch.";

  return {
    score: finalScore,
    summary,
    changedFiles: uniqueFiles,
    codeFilesChanged,
    knowledgeFilesChanged,
    signals,
    confidence
  };
}
