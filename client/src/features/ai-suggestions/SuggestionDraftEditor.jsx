import { useState } from "react";
import { requestSuggestions } from "../../api/libraryApi.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../components/common/index.jsx";
import { Badge, Button, Card, Input } from "../../components/ui/index.jsx";
import "./suggestions.css";

/** Editable, human-approved suggestion draft with reject and accept actions. */
export default function SuggestionDraftEditor({ bookId }) {
  const { student } = useAuth();
  const showToast = useToast();
  const [draft, setDraft] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [accepted, setAccepted] = useState(false);

  async function generate() {
    setLoading(true);
    setError("");
    setAccepted(false);
    try {
      const response = await requestSuggestions(student.id, bookId);
      setDraft({
        ...response.data,
        suggestions: response.data.suggestions.map((item) => ({ ...item })),
      });
    } catch (caughtError) {
      setError(caughtError.message);
    } finally {
      setLoading(false);
    }
  }

  function updateReason(index, reason) {
    setDraft((current) => ({
      ...current,
      suggestions: current.suggestions.map((item, itemIndex) =>
        itemIndex === index ? { ...item, reason } : item,
      ),
    }));
  }

  function removeSuggestion(index) {
    setDraft((current) => ({
      ...current,
      suggestions: current.suggestions.filter(
        (_, itemIndex) => itemIndex !== index,
      ),
    }));
  }

  function accept() {
    setAccepted(true);
    showToast("AI-generated suggestions accepted.", "success");
  }

  function rejectDraft() {
    setDraft(null);
    setAccepted(false);
    showToast("Suggestion draft discarded.", "info");
  }

  if (!draft) {
    return (
      <Card className="suggestion-panel">
        <div>
          <Badge variant="ai">AI-generated suggestions</Badge>
          <h2>Find related books</h2>
          <p>Suggestions will remain a draft until you review and accept it.</p>
        </div>
        {error ? (
          <p role="alert" className="suggestion-error">
            {error}
          </p>
        ) : null}
        <Button variant="secondary" disabled={loading} onClick={generate}>
          {loading ? "Thinking…" : "Generate suggestions"}
        </Button>
      </Card>
    );
  }

  return (
    <Card className="suggestion-panel suggestion-panel--draft">
      <div className="suggestion-panel__heading">
        <div>
          <Badge variant="ai">AI-generated draft</Badge>
          <h2>Review suggestions</h2>
        </div>
        <span>
          {draft.source === "gemini" ? "Gemini" : "Rule-based fallback"}
        </span>
      </div>
      <p>{draft.notice}</p>
      {draft.suggestions.length === 0 ? (
        <p>No editable suggestions were found.</p>
      ) : (
        <div className="suggestion-list">
          {draft.suggestions.map((item, index) => (
            <div className="suggestion-draft" key={item.bookId}>
              <div>
                <strong>{item.title}</strong>
                <span>
                  {item.author} · {item.readingLevel}
                </span>
              </div>
              <label>
                <span>Why this is suggested</span>
                <Input
                  value={item.reason}
                  onChange={(event) => updateReason(index, event.target.value)}
                  disabled={accepted}
                />
              </label>
              <Button
                variant="ghost"
                disabled={accepted}
                onClick={() => removeSuggestion(index)}
              >
                Remove
              </Button>
            </div>
          ))}
        </div>
      )}
      {accepted ? (
        <p role="status" className="suggestion-accepted">
          Draft accepted.
        </p>
      ) : (
        <div className="suggestion-actions">
          <Button variant="ghost" onClick={rejectDraft}>
            Reject / discard
          </Button>
          <Button
            variant="secondary"
            disabled={draft.suggestions.length === 0}
            onClick={accept}
          >
            Accept
          </Button>
        </div>
      )}
    </Card>
  );
}
