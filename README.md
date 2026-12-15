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

## Siftah chat inference connection

The chat UI now posts to the server-side `/api/chat` route. The Hugging Face token is read only by the Vercel function and is never sent to the browser.

Set these environment variables in the **Siftah V3.0** Vercel project (Preview and Production as needed):

- `HF_TOKEN` — Hugging Face token with permission to use the selected inference service.
- `HF_MODEL` — provider-supported model ID when using Hugging Face Inference Providers.
- `HF_INFERENCE_URL` — optional full OpenAI-compatible chat-completions URL for a dedicated model server. When set, it overrides the default Hugging Face router URL.

**Important for the requested GGUF:** the `Qwen4-35B-A3B-abliterated-UD-GGUF-bucket` is object storage, not an inference service. The exact GGUF model is not currently listed as deployed by a Hugging Face Inference Provider, so setting only `HF_TOKEN` will not run that GGUF. To use those exact weights, run them on a dedicated compatible inference host (for example, llama.cpp with Qwen4 support) and set `HF_INFERENCE_URL` to that host's `/v1/chat/completions` endpoint. Keep S3 credentials separate and server-side; they are only needed if the app itself downloads model objects.

The `/api/storage-health` endpoint checks bucket access only. It does not load model weights or start inference. The chat endpoint returns a clear setup error until its token and inference target are configured.
