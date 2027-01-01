// With a key set on the server, Claude writes the answer from the same notes (see api/ask.js).
// Gives back false if that didn't work, and the note itself is the answer.
export async function askClaude(messages, write, signal) {
  const patience = AbortSignal.any([signal, AbortSignal.timeout(20000)]);
  try {
    const reply = await fetch("/api/ask", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ messages }),
      signal: patience,
    });
    if (!reply.ok || !reply.body) return false;
    const reader = reply.body.pipeThrough(new TextDecoderStream()).getReader();
    let text = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return text.trim().length > 0;
      text += value;
      write(text);
    }
  } catch {
    return signal.aborted;
  }
}
