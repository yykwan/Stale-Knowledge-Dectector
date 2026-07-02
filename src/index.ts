import "dotenv/config";
import express, { Request, Response } from "express";
import { loadConfig } from "./config.js";
import { createGitHubClient } from "./github.js";
import { handlePullRequestEvent, handlePushEvent } from "./handlers.js";
import { error, info } from "./logger.js";
import { verifyWebhookSignature } from "./webhooks.js";

const config = loadConfig();
const octokit = createGitHubClient(config.githubToken);

const app = express();
app.use("/webhook", express.raw({ type: "application/json" }));
app.use(express.json());

app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({ status: "ok" });
});

app.post("/webhook", async (req: Request, res: Response) => {
  try {
    const signatureHeader = req.header("x-hub-signature-256") ?? undefined;
    const event = req.header("x-github-event");
    const delivery = req.header("x-github-delivery");

    const payloadBuffer = Buffer.isBuffer(req.body)
      ? req.body
      : Buffer.from(JSON.stringify(req.body));

    const verified = verifyWebhookSignature({
      payload: payloadBuffer,
      secret: config.webhookSecret,
      signatureHeader
    });

    if (!verified) {
      res.status(401).json({ error: "Invalid webhook signature" });
      return;
    }

    const payload = JSON.parse(payloadBuffer.toString("utf8"));
    info("Webhook received", { event, delivery });

    if (event === "push") {
      await handlePushEvent({ payload, octokit, config });
    } else if (event === "pull_request") {
      await handlePullRequestEvent({ payload, octokit, config });
    } else {
      info(`Ignoring unsupported event: ${event}`);
    }

    res.status(200).json({ ok: true });
  } catch (err) {
    error("Webhook handling failed", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.listen(config.port, () => {
  info(`Stale Knowledge Dectector listening on port ${config.port}`);
});
