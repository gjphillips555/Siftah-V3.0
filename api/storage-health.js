import { S3Client, HeadBucketCommand } from "@aws-sdk/client-s3";

const bucket = process.env.HF_S3_BUCKET || "Qwen4-35B-A3B-abliterated-UD-GGUF-bucket";
const endpoint = process.env.HF_S3_ENDPOINT || "https://goodtimegary.s3.hf.co";

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return json(res, 405, { ok: false, error: "Method not allowed" });
  }

  if (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
    return json(res, 503, {
      ok: false,
      configured: false,
      error: "Hugging Face S3 credentials are not configured on the server."
    });
  }

  const s3 = new S3Client({
    endpoint,
    region: process.env.HF_S3_REGION || "us-east-1",
    forcePathStyle: true,
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED"
  });

  try {
    await s3.send(new HeadBucketCommand({ Bucket: bucket }));
    return json(res, 200, {
      ok: true,
      configured: true,
      storage: "Hugging Face S3-compatible storage",
      bucket,
      message: "The S3 bucket is reachable. This checks storage access only; it does not load or run the GGUF model."
    });
  } catch (error) {
    console.error("Hugging Face S3 bucket check failed:", error?.name || "UnknownError");
    return json(res, 502, {
      ok: false,
      configured: true,
      error: "The S3 bucket could not be reached. Check the server-side credentials, bucket permissions, endpoint and bucket name."
    });
  } finally {
    s3.destroy();
  }
}
