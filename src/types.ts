export type StalenessSignal = {
  id: string;
  description: string;
  weight: number;
  evidence: string[];
};

export type StalenessAnalysis = {
  score: number;
  summary: string;
  changedFiles: string[];
  codeFilesChanged: string[];
  knowledgeFilesChanged: string[];
  signals: StalenessSignal[];
  confidence: "low" | "medium" | "high";
};

export type RepositoryRef = {
  owner: string;
  repo: string;
  defaultBranch: string;
};

export type PushContext = {
  before: string;
  after: string;
  branch: string;
  compareUrl?: string;
  sender?: string;
};

export type PullRequestContext = {
  number: number;
  baseBranch: string;
  headBranch: string;
  sender?: string;
};
