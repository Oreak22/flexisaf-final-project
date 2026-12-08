const { suggestRelatedBooks } = require("../services/ruleSuggestionEngine");
const {
  createSuggestionDraft,
  parseGeminiJson,
} = require("../services/geminiSuggestionService");

describe("rule suggestion engine", () => {
  it("ranks related books and excludes the source", () => {
    const catalogue = [
      {
        id: "source",
        title: "Source",
        genre: "Fantasy",
        themes: ["puzzles"],
        readingLevel: "intermediate",
      },
      {
        id: "match",
        title: "Match",
        genre: "Mystery",
        themes: ["mystery", "clues"],
        readingLevel: "intermediate",
      },
      {
        id: "other",
        title: "Other",
        genre: "Nature",
        themes: ["weather"],
        readingLevel: "beginner",
      },
    ];
    const suggestions = suggestRelatedBooks({
      sourceBook: catalogue[0],
      student: { readingLevel: "intermediate" },
      catalogue,
      limit: 4,
    });
    expect(suggestions[0].bookId).toBe("match");
    expect(suggestions.map((item) => item.bookId)).not.toContain("source");
  });
});

describe("Gemini suggestion service", () => {
  const sourceBook = {
    id: "source",
    title: "Source",
    genre: "Fantasy",
    themes: ["puzzles"],
    readingLevel: "intermediate",
  };
  const catalogue = [
    sourceBook,
    {
      id: "match",
      title: "Match",
      author: "Nia",
      genre: "Mystery",
      themes: ["mystery"],
      readingLevel: "intermediate",
    },
  ];
  const student = { readingLevel: "intermediate" };

  it("uses the rule fallback when the API key is missing", async () => {
    const draft = await createSuggestionDraft({
      sourceBook,
      student,
      catalogue,
      env: {},
      fetchImpl: jest.fn(),
    });
    expect(draft.source).toBe("rule-based");
    expect(draft.suggestions.length).toBeGreaterThan(0);
  });

  it("validates Gemini book IDs and discards unknown IDs", async () => {
    const fetchImpl = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    suggestions: [
                      { bookId: "unknown", reason: "Not in catalogue" },
                      { bookId: "match", reason: "A matching mystery." },
                    ],
                  }),
                },
              ],
            },
          },
        ],
      }),
    });
    const draft = await createSuggestionDraft({
      sourceBook,
      student,
      catalogue,
      env: { GEMINI_API_KEY: "test-key" },
      fetchImpl,
    });
    expect(draft.source).toBe("gemini");
    expect(draft.suggestions.map((item) => item.bookId)).toEqual(["match"]);
  });

  it("falls back for malformed Gemini JSON", async () => {
    const fetchImpl = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: "not json" }] } }],
      }),
    });
    const draft = await createSuggestionDraft({
      sourceBook,
      student,
      catalogue,
      env: { GEMINI_API_KEY: "test-key" },
      fetchImpl,
    });
    expect(draft.source).toBe("rule-based");
  });

  it("parses fenced JSON", () => {
    expect(parseGeminiJson('```json\n{"suggestions":[]}\n```')).toEqual({
      suggestions: [],
    });
  });
});
