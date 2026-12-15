# Siftah V3.0

Independent dashboard preview for LootersComputas. This app is isolated in this independent repository, ready for its own Vercel project. Current build is a UI preview only; live authentication, AI model APIs, billing/PayPal, database-backed wallet, forum, and arcade providers must be integrated and tested before production domain cutover.
 

## Status
This is the initial visual/interface scaffold. Live authentication, AI model APIs, billing/PayPal, database-backed wallet, forum, and arcade providers must be integrated and tested before production domain cutover.


## Hugging Face S3-compatible model storage

The Vercel server-side storage check is available at `/api/storage-health`. It performs a bucket-level `HeadBucket` request only; it does not expose credentials, list objects, download model weights, or run inference.

Configure these as **server-side Vercel Environment Variables** for the Siftah V3.0 project (Production and Preview as needed):

- `AWS_ACCESS_KEY_ID` — Hugging Face S3 access key
- `AWS_SECRET_ACCESS_KEY` — Hugging Face S3 secret key
- `HF_S3_BUCKET` — defaults to `Qwen4-35B-A3B-abliterated-UD-GGUF-bucket`
- `HF_S3_ENDPOINT` — defaults to `https://goodtimegary.s3.hf.co`
- `HF_S3_REGION` — defaults to `us-east-1`

Never put these credentials in frontend JavaScript, GitHub source, or a public environment variable. After setting them, call `/api/storage-health` on the Vercel preview URL to verify bucket access.

**Important:** Object storage is not an inference runtime. A separate compatible inference service (for example, a hosted inference endpoint or a server with sufficient RAM/VRAM running llama.cpp) must load the GGUF and expose a private chat-completion API before the Siftah chatbot can use this model. The 35B-class model may require substantial memory and compute; it is not suitable to run inside a standard Vercel function.
