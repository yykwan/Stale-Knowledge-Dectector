const codePatterns = [
  /^src\//i,
  /^app\//i,
  /^lib\//i,
  /^internal\//i,
  /^cmd\//i,
  /^pkg\//i,
  /^server\//i,
  /^client\//i,
  /^api\//i,
  /^services?\//i,
  /^\w+\.(ts|tsx|js|jsx|py|go|rb|java|kt|rs|cs|php|scala)$/i,
  /\.(ts|tsx|js|jsx|py|go|rb|java|kt|rs|cs|php|scala)$/i
];

const knowledgePatterns = [
  /^README\.md$/i,
  /^docs\//i,
  /^CONTRIBUTING\.md$/i,
  /^ARCHITECTURE\.md$/i,
  /^ADR\//i,
  /^DECISIONS\//i,
  /^TROUBLESHOOTING\.md$/i,
  /^SETUP\.md$/i,
  /^DEVELOPMENT\.md$/i,
  /^examples?\//i,
  /^\.github\/(ISSUE_TEMPLATE|PULL_REQUEST_TEMPLATE)/i,
  /^mkdocs\.ya?ml$/i
];

const envAndOpsPatterns = [
  /^Dockerfile$/i,
  /^docker-compose/i,
  /^\.github\/workflows\//i,
  /^\.devcontainer\//i,
  /^Makefile$/i,
  /^\.tool-versions$/i,
  /^\.nvmrc$/i,
  /^\.python-version$/i,
  /^package(-lock)?\.json$/i,
  /^pnpm-lock\.yaml$/i,
  /^yarn\.lock$/i,
  /^requirements(\.dev)?\.txt$/i,
  /^pyproject\.toml$/i,
  /^poetry\.lock$/i,
  /^go\.mod$/i,
  /^go\.sum$/i,
  /^Gemfile(\.lock)?$/i,
  /^Cargo\.(toml|lock)$/i,
  /^pom\.xml$/i,
  /^build\.gradle(\.kts)?$/i
];

export function isCodeFile(path: string): boolean {
  return codePatterns.some((pattern) => pattern.test(path));
}

export function isKnowledgeFile(path: string): boolean {
  return knowledgePatterns.some((pattern) => pattern.test(path));
}

export function isOpsOrEnvFile(path: string): boolean {
  return envAndOpsPatterns.some((pattern) => pattern.test(path));
}

export function isExampleFile(path: string): boolean {
  return /^examples?\//i.test(path);
}
