# Stale Knowledge Dectector

A GitHub webhook tool that detects likely stale knowledge after code changes and alerts maintainers with a confidence score.

## What it does

When a push or pull request arrives, the tool:

1. Pulls changed files using GitHub compare APIs.
2. Runs a heuristic staleness analysis.
3. Computes a score from 0-100 and confidence (`low`, `medium`, `high`).
4. Creates a warning:
   - Pushes: opens or updates a labeled issue (dashboard item).
   - Pull requests: posts a PR comment (and optionally an issue for high scores).

## Stale knowledge definition

The detector treats these as likely stale-knowledge risks:

- Code changed significantly but docs/knowledge files were not updated.
- Dependency, environment, or CI files changed without setup docs updates.
- API-facing files changed without example updates.

It does not attempt to prove content is wrong. It surfaces likely mismatches with confidence.

## Events supported

- `push`
- `pull_request` (`opened`, `synchronize`, `reopened`)

## Repository structure

- `src/index.ts`: Express webhook server.
- `src/webhooks.ts`: GitHub signature verification.
- `src/handlers.ts`: Push and PR event orchestration.
- `src/staleness/analyzer.ts`: Scoring engine.
- `src/staleness/patterns.ts`: File classification patterns.
- `src/github.ts`: GitHub API actions (compare, issue upsert, PR comments).

## Requirements

- Node.js 20+
- A GitHub token with repo permissions
- A webhook secret shared with GitHub

## Setup

1. Install dependencies:

```bash
npm install
```

2. Configure environment:

```bash
cp .env.example .env
```

Fill `.env` values:

- `GITHUB_TOKEN`: token used to call GitHub APIs.
- `GITHUB_WEBHOOK_SECRET`: shared secret for signature validation.
- `PORT`: HTTP port (default 3000).
- `STALE_KNOWLEDGE_MIN_SCORE`: threshold to emit warnings (default 45).
- `STALE_KNOWLEDGE_LABEL`: label used for issue dashboard items.
- `STALE_KNOWLEDGE_DEFAULT_BRANCH_ONLY`: only evaluate default-branch pushes.

3. Run locally:

```bash
npm run dev
```

4. Expose webhook endpoint publicly during development (for example with ngrok):

```bash
ngrok http 3000
```

5. In repository settings, create a webhook:

- Payload URL: `https://your-public-url/webhook`
- Content type: `application/json`
- Secret: same as `GITHUB_WEBHOOK_SECRET`
- Events: `push` and `pull_request`

## How scoring works

Each signal contributes weighted points. Example signals:

- `code_without_knowledge_update`
- `large_code_change`
- `env_or_dependency_changed`
- `api_change_without_examples`

The final score is clamped to `[0, 100]` and mapped to confidence:

- `0-44`: low
- `45-69`: medium
- `70-100`: high

## Output examples

- Issue title: `Stale Knowledge Dectector: main a1b2c3d`
- PR comment section: `Stale Knowledge Dectector Warning`

Both include summary, score, confidence, and detected signals.

## First-version limitations

- Uses path-based heuristics; no semantic diff parsing.
- Does not inspect markdown correctness directly.
- Uses issue label as a simple dashboard mechanism.

## Future improvements

- Add CODEOWNERS-aware routing of warnings.
- Add language-aware API surface detection.
- Add historical trend scoring to reduce noise.
- Add optional check-run status integration.
