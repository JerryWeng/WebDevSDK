//#region src/api.ts
var e = class extends Error {};
function t(t) {
	async function n(n, r) {
		let i = new URL(n, t.apiUrl), a;
		try {
			a = await fetch(i, {
				...r,
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${t.token}`,
					...r?.headers
				}
			});
		} catch {
			throw new e("Could not reach the server. Check your connection and try again.");
		}
		if (!a.ok) throw new e((await a.json().catch(() => null))?.error ?? `Request failed with status ${a.status}.`);
		if (a.status !== 204) return a.json();
	}
	return {
		listMenuItems: () => n("/menu-items"),
		createMenuItem: (e) => n("/menu-items", {
			method: "POST",
			body: JSON.stringify(e)
		}),
		updateMenuItem: (e, t) => n(`/menu-items/${e}`, {
			method: "PUT",
			body: JSON.stringify(t)
		}),
		deleteMenuItem: (e) => n(`/menu-items/${e}`, { method: "DELETE" })
	};
}
//#endregion
//#region src/store.ts
function n(e, t) {
	return e instanceof Error ? e.message : t;
}
function r(e) {
	let t = {
		items: [],
		loading: !0,
		error: null,
		view: { mode: "list" },
		saving: !1,
		formError: null,
		deletingId: null,
		deleteError: null
	}, r = /* @__PURE__ */ new Set();
	function i(e) {
		t = {
			...t,
			...e
		}, r.forEach((e) => e(t));
	}
	function a() {
		return t;
	}
	function o(e) {
		return r.add(e), () => r.delete(e);
	}
	async function s() {
		i({
			loading: !0,
			error: null
		});
		try {
			i({
				items: await e.listMenuItems(),
				loading: !1
			});
		} catch (e) {
			i({
				loading: !1,
				error: n(e, "Failed to load menu items.")
			});
		}
	}
	async function c() {
		try {
			i({ items: await e.listMenuItems() });
		} catch {}
	}
	function l() {
		i({
			view: { mode: "list" },
			formError: null
		});
	}
	function u() {
		i({
			view: { mode: "create" },
			formError: null
		});
	}
	function d(e) {
		i({
			view: {
				mode: "edit",
				item: e
			},
			formError: null
		});
	}
	async function f(r) {
		i({
			saving: !0,
			formError: null
		});
		try {
			let n = await e.createMenuItem(r);
			i({
				items: [...t.items, n],
				saving: !1,
				view: { mode: "list" }
			});
		} catch (e) {
			i({
				saving: !1,
				formError: n(e, "Failed to save menu item.")
			});
		}
	}
	async function p(r, a) {
		i({
			saving: !0,
			formError: null
		});
		try {
			let n = await e.updateMenuItem(r, a);
			i({
				items: t.items.map((e) => e.id === r ? n : e),
				saving: !1,
				view: { mode: "list" }
			});
		} catch (e) {
			i({
				saving: !1,
				formError: n(e, "Failed to save menu item.")
			});
		}
	}
	async function m(r) {
		i({
			deletingId: r,
			deleteError: null
		});
		try {
			await e.deleteMenuItem(r), i({
				items: t.items.filter((e) => e.id !== r),
				deletingId: null
			});
		} catch (e) {
			i({
				deletingId: null,
				deleteError: {
					id: r,
					message: n(e, "Failed to delete menu item.")
				}
			});
		}
	}
	return {
		getState: a,
		subscribe: o,
		refresh: s,
		refreshInBackground: c,
		showList: l,
		showCreate: u,
		showEdit: d,
		create: f,
		update: p,
		remove: m
	};
}
//#endregion
//#region src/views/list.ts
var i = new Intl.NumberFormat("en-US", {
	style: "currency",
	currency: "USD"
});
function a(e, t) {
	let n = t.getState();
	e.innerHTML = "";
	let r = document.createElement("div");
	r.className = "menu-sdk-list";
	let i = document.createElement("div");
	i.className = "list-header";
	let a = document.createElement("h2");
	a.textContent = "Menu Items";
	let s = document.createElement("button");
	if (s.type = "button", s.className = "primary", s.textContent = "Add item", s.disabled = n.loading, s.addEventListener("click", () => t.showCreate()), i.append(a, s), r.appendChild(i), n.error) {
		let e = document.createElement("div");
		e.className = "banner banner-error";
		let i = document.createElement("span");
		i.textContent = n.error;
		let a = document.createElement("button");
		a.type = "button", a.textContent = "Retry", a.addEventListener("click", () => t.refresh()), e.append(i, a), r.appendChild(e);
	}
	if (n.loading) {
		let t = document.createElement("p");
		t.className = "status", t.textContent = "Loading menu…", r.appendChild(t), e.appendChild(r);
		return;
	}
	if (n.items.length === 0) {
		let t = document.createElement("p");
		t.className = "empty-state", t.textContent = "No menu items yet — add one to get started.", r.appendChild(t), e.appendChild(r);
		return;
	}
	let c = document.createElement("table");
	c.className = "menu-item-list";
	let l = document.createElement("thead");
	l.innerHTML = "\n    <tr>\n      <th>Name</th>\n      <th>Price</th>\n      <th>Description</th>\n      <th aria-label=\"Actions\"></th>\n    </tr>\n  ", c.appendChild(l);
	let u = document.createElement("tbody");
	for (let e of n.items) o(u, e, t, n);
	c.appendChild(u), r.appendChild(c), e.appendChild(r);
}
function o(e, t, n, r) {
	let a = r.deletingId === t.id, o = document.createElement("tr"), s = document.createElement("td");
	s.textContent = t.name;
	let c = document.createElement("td");
	c.textContent = i.format(t.price);
	let l = document.createElement("td");
	l.textContent = t.description;
	let u = document.createElement("td");
	u.className = "row-actions";
	let d = document.createElement("button");
	d.type = "button", d.textContent = "Edit", d.disabled = a, d.addEventListener("click", () => n.showEdit(t));
	let f = document.createElement("button");
	if (f.type = "button", f.className = "danger", f.textContent = a ? "Deleting…" : "Delete", f.disabled = a, f.addEventListener("click", () => {
		window.confirm(`Delete "${t.name}"? This can't be undone.`) && n.remove(t.id);
	}), u.append(d, f), o.append(s, c, l, u), e.appendChild(o), r.deleteError?.id === t.id) {
		let t = document.createElement("tr"), n = document.createElement("td");
		n.colSpan = 4, n.className = "form-error", n.textContent = r.deleteError.message, t.appendChild(n), e.appendChild(t);
	}
}
//#endregion
//#region src/views/form.ts
function s(e, t) {
	let n = t.getState(), r = n.view;
	if (r.mode === "list") return;
	let i = r.mode === "edit", a = i ? r.item : void 0;
	e.innerHTML = "";
	let o = document.createElement("form");
	o.className = "menu-item-form";
	let s = document.createElement("h2");
	if (s.textContent = i ? "Edit menu item" : "Add menu item", o.appendChild(s), n.formError) {
		let e = document.createElement("p");
		e.className = "form-error", e.textContent = n.formError, o.appendChild(e);
	}
	let l = document.createElement("label");
	l.append("Name");
	let u = document.createElement("input");
	u.type = "text", u.value = a?.name ?? "", u.disabled = n.saving, l.appendChild(u), o.appendChild(l);
	let d = document.createElement("label");
	d.append("Price");
	let f = document.createElement("input");
	f.type = "number", f.step = "0.01", f.min = "0", f.value = a ? String(a.price) : "", f.disabled = n.saving, d.appendChild(f), o.appendChild(d);
	let p = document.createElement("label");
	p.append("Description");
	let m = document.createElement("textarea");
	m.rows = 3, m.value = a?.description ?? "", m.disabled = n.saving, p.appendChild(m), o.appendChild(p);
	let h = document.createElement("p");
	h.className = "form-error", h.style.display = "none", o.appendChild(h);
	let g = document.createElement("div");
	g.className = "form-actions";
	let _ = document.createElement("button");
	_.type = "submit", _.className = "primary", _.disabled = n.saving, _.textContent = n.saving ? "Saving…" : i ? "Save changes" : "Add item";
	let v = document.createElement("button");
	v.type = "button", v.disabled = n.saving, v.textContent = "Cancel", v.addEventListener("click", () => t.showList()), g.append(_, v), o.appendChild(g), o.addEventListener("submit", (e) => {
		e.preventDefault();
		let n = c(u.value, f.value);
		if (n) {
			h.textContent = n, h.style.display = "";
			return;
		}
		h.style.display = "none";
		let a = {
			name: u.value.trim(),
			price: Number(f.value),
			description: m.value.trim()
		};
		i ? t.update(r.item.id, a) : t.create(a);
	}), e.appendChild(o);
}
function c(e, t) {
	if (e.trim().length === 0) return "Name is required.";
	let n = Number(t);
	return t.trim().length === 0 || !Number.isFinite(n) || n < 0 ? "Price must be a non-negative number." : null;
}
//#endregion
//#region src/render.ts
function l(e, t) {
	t.getState().view.mode === "list" ? a(e, t) : s(e, t);
}
//#endregion
//#region src/styles.ts
var u = "\n:host {\n  all: initial;\n  display: block;\n}\n\n.menu-sdk {\n  --bg: #ffffff;\n  --surface: #f7f8fa;\n  --border: #e2e5ea;\n  --text: #1a1d23;\n  --text-muted: #6b7280;\n  --primary: #2563eb;\n  --primary-dark: #1d4ed8;\n  --danger: #dc2626;\n  --danger-dark: #b91c1c;\n\n  display: block;\n  font-family: system-ui, -apple-system, \"Segoe UI\", sans-serif;\n  font-size: 14px;\n  line-height: 1.5;\n  color: var(--text);\n  background: var(--bg);\n  border: 1px solid var(--border);\n  border-radius: 8px;\n  padding: 20px;\n  box-sizing: border-box;\n}\n\n.menu-sdk[data-theme=\"dark\"] {\n  --bg: #16181d;\n  --surface: #1e2127;\n  --border: #2c3038;\n  --text: #f0f1f3;\n  --text-muted: #9aa0aa;\n}\n\n.menu-sdk *,\n.menu-sdk *::before,\n.menu-sdk *::after {\n  box-sizing: border-box;\n}\n\n.menu-sdk h2 {\n  margin: 0;\n  font-size: 1.1rem;\n}\n\n.list-header {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  margin-bottom: 16px;\n}\n\nbutton {\n  font: inherit;\n  cursor: pointer;\n  border: 1px solid var(--border);\n  background: var(--surface);\n  color: var(--text);\n  border-radius: 6px;\n  padding: 6px 12px;\n}\n\nbutton:hover:not(:disabled) {\n  border-color: var(--text-muted);\n}\n\nbutton:disabled {\n  cursor: not-allowed;\n  opacity: 0.6;\n}\n\nbutton.primary {\n  background: var(--primary);\n  border-color: var(--primary);\n  color: #fff;\n}\n\nbutton.primary:hover:not(:disabled) {\n  background: var(--primary-dark);\n  border-color: var(--primary-dark);\n}\n\nbutton.danger {\n  color: var(--danger);\n}\n\nbutton.danger:hover:not(:disabled) {\n  background: var(--danger);\n  border-color: var(--danger);\n  color: #fff;\n}\n\n.status {\n  color: var(--text-muted);\n  padding: 12px 0;\n}\n\n.status-error {\n  color: var(--danger);\n}\n\n.empty-state {\n  color: var(--text-muted);\n  padding: 24px 0;\n  text-align: center;\n}\n\n.banner {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 10px 12px;\n  border-radius: 6px;\n  margin-bottom: 16px;\n}\n\n.banner-error {\n  background: color-mix(in srgb, var(--danger) 12%, var(--bg));\n  color: var(--danger);\n}\n\ntable.menu-item-list {\n  width: 100%;\n  border-collapse: collapse;\n}\n\ntable.menu-item-list th,\ntable.menu-item-list td {\n  text-align: left;\n  padding: 8px 6px;\n  border-bottom: 1px solid var(--border);\n  vertical-align: top;\n}\n\ntable.menu-item-list th {\n  color: var(--text-muted);\n  font-weight: 600;\n  font-size: 0.8rem;\n  text-transform: uppercase;\n  letter-spacing: 0.03em;\n}\n\n.row-actions {\n  white-space: nowrap;\n  text-align: right;\n}\n\n.row-actions button {\n  margin-left: 6px;\n}\n\n.form-error {\n  color: var(--danger);\n  margin: 8px 0;\n}\n\n.menu-item-form {\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n  max-width: 420px;\n}\n\n.menu-item-form label {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  font-size: 0.85rem;\n  color: var(--text-muted);\n}\n\n.menu-item-form input,\n.menu-item-form textarea {\n  font: inherit;\n  color: var(--text);\n  background: var(--surface);\n  border: 1px solid var(--border);\n  border-radius: 6px;\n  padding: 8px 10px;\n}\n\n.menu-item-form textarea {\n  resize: vertical;\n}\n\n.form-actions {\n  display: flex;\n  gap: 8px;\n  margin-top: 4px;\n}\n";
//#endregion
//#region src/index.ts
function d(e, n) {
	let i = e.shadowRoot ?? e.attachShadow({ mode: "open" });
	i.innerHTML = "";
	let a = document.createElement("style");
	a.textContent = u, i.appendChild(a);
	let o = document.createElement("div");
	o.className = "menu-sdk", o.dataset.theme = n.theme ?? "light", i.appendChild(o);
	let s = r(t(n)), c = s.subscribe(() => l(o, s));
	l(o, s), s.refresh();
	let d = () => {
		if (document.visibilityState !== "visible") return;
		let e = s.getState();
		e.view.mode !== "list" || e.loading || e.deletingId !== null || s.refreshInBackground();
	};
	return document.addEventListener("visibilitychange", d), { unmount() {
		document.removeEventListener("visibilitychange", d), c(), i.innerHTML = "";
	} };
}
//#endregion
export { e as ApiError, d as mount };
