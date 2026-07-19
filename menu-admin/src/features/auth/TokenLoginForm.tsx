import { useState } from "react";
import type { FormEvent } from "react";

interface TokenLoginFormProps {
  onSubmit: (token: string) => Promise<void>;
}

export function TokenLoginForm({ onSubmit }: TokenLoginFormProps) {
  const [token, setToken] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (token.trim().length === 0) {
      setError("Access token is required.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(token.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed.");
      setSubmitting(false);
      return;
    }
    setSubmitting(false);
  }

  return (
    <form className="token-login-form" onSubmit={handleSubmit}>
      <h2>Sign in</h2>

      <p className="login-hint">
        Enter your restaurant&rsquo;s access token. The token determines which menu you
        manage — in a real deployment it would come from a login session rather than be
        typed by hand.
      </p>

      {error && <p className="form-error">{error}</p>}

      <label>
        Access token
        <input
          type="password"
          autoComplete="off"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          disabled={submitting}
          autoFocus
        />
      </label>

      <div className="form-actions">
        <button type="submit" disabled={submitting}>
          {submitting ? "Signing in…" : "Sign in"}
        </button>
      </div>
    </form>
  );
}
