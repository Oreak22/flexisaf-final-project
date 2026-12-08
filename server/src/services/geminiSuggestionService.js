const { suggestRelatedBooks } = require("./ruleSuggestionEngine.js");

const GEMINI_TIMEOUT_MS = 7000;

function parseGeminiJson(text) {
  const cleaned = text
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/, "")
    .trim();
  return JSON.parse(cleaned);
}

/** Calls Gemini server-side, validates catalogue IDs, and always falls back locally. */
async function createSuggestionDraft({
  sourceBook,
  student,
  catalogue,
  env = process.env,
  fetchImpl = globalThis.fetch,
}) {
  const fallback = suggestRelatedBooks({
    sourceBook,
    student,
    catalogue,
    limit: 4,
  });
  const apiKey = env.GEMINI_API_KEY;
  if (!apiKey || !fetchImpl) {
    return {
      suggestions: fallback,
      source: "rule-based",
      notice:
        "AI is unavailable, so reviewed library suggestions are shown instead.",
    };
  }

  const candidates = catalogue
    .filter((book) => book.id !== sourceBook.id)
    .slice(0, 20)
    .map((book) => ({
      id: book.id,
      title: book.title,
      themes: book.themes,
      readingLevel: book.readingLevel,
    }));

  const prompt = `You are a school librarian. Recommend 2 to 4 books from this approved catalogue only.\nSource book: ${JSON.stringify({ title: sourceBook.title, themes: sourceBook.themes, readingLevel: sourceBook.readingLevel })}\nStudent reading level: ${student.readingLevel}\nCandidates: ${JSON.stringify(candidates)}\nReturn only valid JSON: {"suggestions":[{"bookId":"catalogue-id","reason":"short readable reason"}]}`;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);
    try {
      const response = await fetchImpl(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: "application/json",
              temperature: 0.2,
            },
          }),
        },
      );
      if (!response.ok) throw new Error(`Gemini returned ${response.status}`);
      const payload = await response.json();
      const text = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error("Gemini returned no text");
      const parsed = parseGeminiJson(text);
      if (!Array.isArray(parsed?.suggestions))
        throw new Error("Malformed Gemini response");

      const known = new Map(catalogue.map((book) => [book.id, book]));
      const seen = new Set();
      const suggestions = parsed.suggestions
        .filter(
          (item) =>
            typeof item?.bookId === "string" &&
            typeof item?.reason === "string",
        )
        .map((item) => {
          const book = known.get(item.bookId);
          if (!book || seen.has(book.id) || book.id === sourceBook.id)
            return null;
          seen.add(book.id);
          return {
            bookId: book.id,
            title: book.title,
            author: book.author,
            readingLevel: book.readingLevel,
            score: null,
            reason: item.reason.slice(0, 240),
          };
        })
        .filter(Boolean)
        .slice(0, 4);

      if (suggestions.length > 0) {
        return {
          suggestions,
          source: "gemini",
          notice: "AI-generated draft — review before accepting.",
        };
      }
    } catch {
      // Retry once, then use the deterministic fallback.
    } finally {
      clearTimeout(timeout);
    }
  }

  return {
    suggestions: fallback,
    source: "rule-based",
    notice:
      "AI could not provide a safe draft, so reviewed library suggestions are shown instead.",
  };
}

module.exports = { createSuggestionDraft, parseGeminiJson };
