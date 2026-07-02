import crypto from "node:crypto";

export function verifyWebhookSignature(params: {
  payload: Buffer;
  secret: string;
  signatureHeader?: string;
}): boolean {
  const { payload, secret, signatureHeader } = params;
  if (!signatureHeader) {
    return false;
  }

  const expected = `sha256=${crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex")}`;

  const expectedBuffer = Buffer.from(expected, "utf8");
  const receivedBuffer = Buffer.from(signatureHeader, "utf8");

  if (expectedBuffer.length !== receivedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
}
