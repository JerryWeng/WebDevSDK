// Injected into the shadow root's own <style> tag — never into the host document's
// <head>. Shadow DOM already stops these *rules* from matching anything outside the
// shadow tree (and stops the host's rules from matching anything inside it), but
// inherited CSS properties (color, font-family, line-height, etc.) still cascade in
// from whatever the host element happens to look like. `:host { all: initial }`
// resets those inherited values at the boundary so the widget looks the same
// regardless of what page it's dropped into.
export const styles = `
:host {
  all: initial;
  display: block;
}

.menu-sdk {
  --bg: #ffffff;
  --surface: #f7f8fa;
  --border: #e2e5ea;
  --text: #1a1d23;
  --text-muted: #6b7280;
  --primary: #2563eb;
  --primary-dark: #1d4ed8;
  --danger: #dc2626;
  --danger-dark: #b91c1c;

  display: block;
  font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
  font-size: 14px;
  line-height: 1.5;
  color: var(--text);
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 20px;
  box-sizing: border-box;
}

.menu-sdk[data-theme="dark"] {
  --bg: #16181d;
  --surface: #1e2127;
  --border: #2c3038;
  --text: #f0f1f3;
  --text-muted: #9aa0aa;
}

.menu-sdk *,
.menu-sdk *::before,
.menu-sdk *::after {
  box-sizing: border-box;
}

.menu-sdk h2 {
  margin: 0;
  font-size: 1.1rem;
}

.list-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

button {
  font: inherit;
  cursor: pointer;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  border-radius: 6px;
  padding: 6px 12px;
}

button:hover:not(:disabled) {
  border-color: var(--text-muted);
}

button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

button.primary {
  background: var(--primary);
  border-color: var(--primary);
  color: #fff;
}

button.primary:hover:not(:disabled) {
  background: var(--primary-dark);
  border-color: var(--primary-dark);
}

button.danger {
  color: var(--danger);
}

button.danger:hover:not(:disabled) {
  background: var(--danger);
  border-color: var(--danger);
  color: #fff;
}

.status {
  color: var(--text-muted);
  padding: 12px 0;
}

.status-error {
  color: var(--danger);
}

.empty-state {
  color: var(--text-muted);
  padding: 24px 0;
  text-align: center;
}

.banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 6px;
  margin-bottom: 16px;
}

.banner-error {
  background: color-mix(in srgb, var(--danger) 12%, var(--bg));
  color: var(--danger);
}

table.menu-item-list {
  width: 100%;
  border-collapse: collapse;
}

table.menu-item-list th,
table.menu-item-list td {
  text-align: left;
  padding: 8px 6px;
  border-bottom: 1px solid var(--border);
  vertical-align: top;
}

table.menu-item-list th {
  color: var(--text-muted);
  font-weight: 600;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.row-actions {
  white-space: nowrap;
  text-align: right;
}

.row-actions button {
  margin-left: 6px;
}

.form-error {
  color: var(--danger);
  margin: 8px 0;
}

.menu-item-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 420px;
}

.menu-item-form label {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 0.85rem;
  color: var(--text-muted);
}

.menu-item-form input,
.menu-item-form textarea {
  font: inherit;
  color: var(--text);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 8px 10px;
}

.menu-item-form textarea {
  resize: vertical;
}

.form-actions {
  display: flex;
  gap: 8px;
  margin-top: 4px;
}
`;
