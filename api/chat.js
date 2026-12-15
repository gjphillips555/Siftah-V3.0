function json(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

function safeMessages(input) {
  if (!Array.isArray(input)) return null;
  const messages = input.slice(-20).map((item) => {
    if (!item || !["user", "assistant"].includes(item.role) || typeof item.content !== "string") return null;
    const content = item.content.trim().slice(0, 8000);
    return content ? { role: item.role, content } : null;
  });
  return messages.length && messages.every(Boolean) ? messages : null;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return json(res, 405, { error: "Method not allowed" });
  }

  const token = process.env.HF_TOKEN || process.env.HUGGINGFACEHUB_API_TOKEN;
  const model = process.env.HF_MODEL;
  const endpoint = process.env.HF_INFERENCE_URL || "https://router.huggingface.co/v1/chat/completions";
  if (!token) return json(res, 503, { error: "Hugging Face token is not configured on the Siftah V3.0 Vercel project." });
  if (!model) return json(res, 503, { error: "The HF_MODEL setting is missing. Set it to a model supported by your Hugging Face inference provider, or configure HF_INFERENCE_URL for your dedicated GGUF inference server." });

  const messages = safeMessages(req.body?.messages);
  if (!messages) return json(res, 400, { error: "Send at least one valid chat message." });

  try {
    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: "You are Siftah, the helpful AI assistant for Looters Computas. Be clear, practical, and honest about limitations." },
          ...messages
        ],
        stream: false,
        max_tokens: 1200,
        temperature: 0.7
      }),
      signal: AbortSignal.timeout(55000)
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error("Hugging Face inference request failed:", upstream.status, data?.error || data?.message || "upstream error");
      const message = upstream.status === 401 || upstream.status === 403
        ? "Hugging Face rejected the token or the token lacks permission for this model."
        : upstream.status === 404
          ? "The model or inference endpoint was not found. Check HF_MODEL and HF_INFERENCE_URL."
          : "The Hugging Face inference service could not complete the request.";
      return json(res, upstream.status >= 500 ? 502 : upstream.status, { error: message });
    }

    const reply = data?.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) {
      return json(res, 502, { error: "The model returned an empty or unsupported response format." });
    }
    return json(res, 200, { reply: reply.trim() });
  } catch (error) {
    console.error("Siftah inference request error:", error?.name || "UnknownError");
    return json(res, 502, { error: error?.name === "TimeoutError" ? "The model took too long to respond. Try again." : "Could not reach the Hugging Face inference service." });
  }
}
