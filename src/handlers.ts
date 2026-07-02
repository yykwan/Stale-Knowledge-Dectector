import { Octokit } from "@octokit/rest";
import { AppConfig } from "./config.js";
import {
  buildIssueBody,
  commentOnPullRequest,
  getChangedFilesFromCompare,
  upsertIssueWarning
} from "./github.js";
import { info } from "./logger.js";
import { analyzeStaleness } from "./staleness/analyzer.js";

function titleForPush(branch: string, after: string): string {
  return `Stale Knowledge Dectector: ${branch} ${after.slice(0, 7)}`;
}

function parseBranch(ref: string | undefined): string {
  if (!ref) {
    return "unknown";
  }
  return ref.replace("refs/heads/", "");
}

export async function handlePushEvent(params: {
  payload: any;
  octokit: Octokit;
  config: AppConfig;
}): Promise<void> {
  const { payload, octokit, config } = params;

  const owner = payload.repository?.owner?.login;
  const repo = payload.repository?.name;
  const before = payload.before;
  const after = payload.after;
  const defaultBranch = payload.repository?.default_branch;
  const branch = parseBranch(payload.ref);

  if (!owner || !repo || !before || !after || !defaultBranch) {
    info("Push event missing required fields; skipping.");
    return;
  }

  if (config.defaultBranchOnly && branch !== defaultBranch) {
    info(`Push on non-default branch ${branch}; skipping by config.`);
    return;
  }

  if (after === "0000000000000000000000000000000000000000") {
    info("Branch deletion push; skipping.");
    return;
  }

  const changedFiles = await getChangedFilesFromCompare(
    octokit,
    owner,
    repo,
    before,
    after
  );

  const analysis = analyzeStaleness(changedFiles);
  info("Push analysis complete", {
    owner,
    repo,
    branch,
    score: analysis.score,
    confidence: analysis.confidence
  });

  if (analysis.score < config.minScore) {
    info("Score below threshold; no issue created.", {
      score: analysis.score,
      threshold: config.minScore
    });
    return;
  }

  const body = buildIssueBody(analysis, {
    branch,
    before,
    after,
    compareUrl: payload.compare,
    sender: payload.sender?.login
  });

  await upsertIssueWarning({
    octokit,
    owner,
    repo,
    labelName: config.labelName,
    title: titleForPush(branch, after),
    body
  });
}

export async function handlePullRequestEvent(params: {
  payload: any;
  octokit: Octokit;
  config: AppConfig;
}): Promise<void> {
  const { payload, octokit, config } = params;
  const action = payload.action;

  if (!["opened", "synchronize", "reopened"].includes(action)) {
    info(`PR action ${action} is ignored.`);
    return;
  }

  const owner = payload.repository?.owner?.login;
  const repo = payload.repository?.name;
  const base = payload.pull_request?.base?.sha;
  const head = payload.pull_request?.head?.sha;
  const prNumber = payload.pull_request?.number;

  if (!owner || !repo || !base || !head || !prNumber) {
    info("PR event missing required fields; skipping.");
    return;
  }

  const changedFiles = await getChangedFilesFromCompare(
    octokit,
    owner,
    repo,
    base,
    head
  );

  const analysis = analyzeStaleness(changedFiles);
  info("PR analysis complete", {
    owner,
    repo,
    prNumber,
    score: analysis.score,
    confidence: analysis.confidence
  });

  if (analysis.score < config.minScore) {
    info("PR score below threshold; no comment created.", {
      score: analysis.score,
      threshold: config.minScore
    });
    return;
  }

  const body = [
    "## Stale Knowledge Dectector Warning",
    `${analysis.summary} (score: **${analysis.score}**, confidence: **${analysis.confidence}**).`,
    "",
    "Please verify docs, setup, architecture notes, and examples before merge.",
    "",
    "### Signals",
    ...analysis.signals.map((signal) => `- ${signal.description} (weight ${signal.weight})`),
    "",
    "_Generated automatically._"
  ].join("\n");

  await commentOnPullRequest({
    octokit,
    owner,
    repo,
    prNumber,
    body
  });

  if (analysis.score >= config.minScore + 20) {
    await upsertIssueWarning({
      octokit,
      owner,
      repo,
      labelName: config.labelName,
      title: `Stale Knowledge Dectector: PR #${prNumber}`,
      body
    });
  }
}
