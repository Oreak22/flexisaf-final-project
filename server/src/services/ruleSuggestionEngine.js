const glossary = require("../data/glossary.json");

const readingRank = {
  beginner: 1,
  developing: 2,
  intermediate: 3,
  advanced: 4,
};

function expandedThemes(themes = []) {
  const expanded = new Set(themes.map((theme) => String(theme).toLowerCase()));
  themes.forEach((theme) => {
    (glossary[String(theme).toLowerCase()] || []).forEach((related) =>
      expanded.add(related),
    );
  });
  return expanded;
}

/** Deterministic reviewed glossary and weighted catalogue scoring. */
function suggestRelatedBooks({ sourceBook, student, catalogue, limit = 4 }) {
  if (!sourceBook) return [];
  const sourceThemes = expandedThemes(sourceBook.themes);
  const studentLevel =
    readingRank[student?.readingLevel] ||
    readingRank[sourceBook.readingLevel] ||
    2;

  return catalogue
    .filter((book) => book.id !== sourceBook.id)
    .map((book) => {
      const bookThemes = expandedThemes(book.themes);
      const sharedThemes = [...sourceThemes].filter((theme) =>
        bookThemes.has(theme),
      ).length;
      const sameGenre =
        book.genre.toLower?.() === sourceBook.genre.toLower?.() ? 4 : 0;
      const levelDistance = Math.abs(
        (readingRank[book.readingLevel] || 2) - studentLevel,
      );
      const levelScore = Math.max(0, 3 - levelDistance);
      const score = sharedThemes * 3 + sameGenre + levelScore;
      const reasons = [];
      if (sharedThemes) reasons.push("shares related themes");
      if (sameGenre) reasons.push(`is also ${sourceBook.genre}`);
      if (levelDistance === 0) reasons.push("matches your reading level");
      return {
        bookId: book.id,
        title: book.title,
        author: book.author,
        readingLevel: book.readingLevel,
        score,
        reason:
          reasons.length > 0
            ? `A good match because it ${reasons.join(" and ")}.`
            : "A varied read to explore beside this book.",
      };
    })
    .filter((suggestion) => suggestion.score > 0)
    .sort(
      (left, right) =>
        right.score - left.score || left.title.localeCompare(right.title),
    )
    .slice(0, limit);
}

module.exports = { suggestRelatedBooks };
