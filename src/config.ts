export type AppConfig = {
  githubToken: string;
  webhookSecret: string;
  port: number;
  minScore: number;
  labelName: string;
  defaultBranchOnly: boolean;
};

function required(name: string): string {
  const value = process.env[name];
  if (!value || value.trim().length === 0) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function optional(name: string, fallback: string): string {
  const value = process.env[name];
  return value && value.trim().length > 0 ? value : fallback;
}

function asNumber(value: string, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function asBoolean(value: string, fallback: boolean): boolean {
  const normalized = value.trim().toLowerCase();
  if (["true", "1", "yes", "on"].includes(normalized)) {
    return true;
  }
  if (["false", "0", "no", "off"].includes(normalized)) {
    return false;
  }
  return fallback;
}

export function loadConfig(): AppConfig {
  return {
    githubToken: required("GITHUB_TOKEN"),
    webhookSecret: required("GITHUB_WEBHOOK_SECRET"),
    port: asNumber(optional("PORT", "3000"), 3000),
    minScore: asNumber(optional("STALE_KNOWLEDGE_MIN_SCORE", "45"), 45),
    labelName: optional("STALE_KNOWLEDGE_LABEL", "stale-knowledge"),
    defaultBranchOnly: asBoolean(
      optional("STALE_KNOWLEDGE_DEFAULT_BRANCH_ONLY", "true"),
      true
    )
  };
}
