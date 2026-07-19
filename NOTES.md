# NOTES

This file documents key decisions made throughout the project, what was
deliberately left out or deferred, and where AI tooling helped vs. where decisions
were overridden.

## Schema: Including restaurant_id from Step 1

The `restaurant_id` schema decision was mine, upfront — anticipating that the SDK
would eventually need to support more than one restaurant using it.

Step 1 (`backend/` + `menu-admin/`) is scoped as single-tenant — no concept of
multiple restaurants, no authentication. Even so, the `menu_items` table includes a
`restaurant_id` column from the start, and every row is seeded with the same
placeholder value (`default-restaurant`).

Reasoning: Step 2 requires the backend to support multiple restaurants, each with
their own isolated menu, once the SDK is embedded into arbitrary host sites. Without
`restaurant_id` now, that would mean a schema migration and a backfill of existing
data when moving into Step 2. Adding the column now costs nothing in Step 1 —
menu-admin simply doesn't expose or use it, it's not part of its UI or its API
responses.

This was a deliberate scope decision, not scope creep: the column exists, but no
auth, multi-tenancy logic, or restaurant-switching UI is being built in Step 1.
menu-admin still behaves as a single-menu tool at this stage.

## Identity model: from a bare `restaurant_id` to a scoped token 

The token-based identity model was a collaboration: AI tooling raised the idea of
using a token for access control once a bare `restaurant_id` turned out to be
insecure (nothing stopped one restaurant from just passing another's id). The
decision to consolidate `restaurantId` and `token` into a single value — one field for
both identity and access, with no separate id left to fall out of sync with it — was
mine.

The SDK originally identified a restaurant purely by the `restaurantId` string from the
Step 1 schema decision above — `mount()` took it as config and sent it on every request.
That has a real access-control hole: a plain id is public information, not a credential.
Nothing stopped one restaurant's integration from being pointed at a different
`restaurantId` — by a typo, a copy-pasted config, or deliberately — and reading or
writing another restaurant's menu, since an id on its own doesn't prove the caller is
actually allowed to act as that restaurant.

**Decision: replace the bare id with a token that both grants access and determines
identity**, rather than keeping them as two independently-supplied values. `token` now
answers "is this caller allowed to manage a menu" and "which restaurant's menu" in one
value, so there's no second field a caller could mismatch against it. In a real
deployment this token would be generated server-side, unguessable, and handed to each
restaurant owner individually (e.g. at onboarding) — never typed in by hand the way the
demo config does.

## menu-admin's role: a hosted admin portal with token sign-in

This decision came out of questioning whether menu-admin still made sense at all: once
the SDK became the way a restaurant manages its menu from inside its own site,
menu-admin — hardcoded to a single restaurant's demo token — looked a bit useless,
reduced to a scaffold the developer had used to scope out what the SDK should look
like. It needed a way to make sense in the architecture or be deleted. The framing of
the problem and the first suggestion — that menu-admin needed some way to access
different restaurants' menus — were mine; AI tooling suggested resolving it with a
token sign-in screen (and supplied the "hosted dashboard vs. embedded widget"
product framing, à la Stripe Dashboard alongside Stripe's embedded components); the
final call to go with the token login was mine.

The tension: hardcoded to one restaurant, menu-admin is just a demo, not a product
surface. But the opposite extreme — an app that lists every restaurant's menu — is
wrong too, since restaurants must never see or modify each other's menus.

**Decision: menu-admin is the hosted admin portal, and the token an admin signs in
with determines which restaurant's menu they manage.** The app opens on a sign-in
screen where the admin enters their access token (validated with a real request
before proceeding, so a bad token errors on the form); every API call then carries
that token, and the backend's existing token scoping does all the isolation work —
the UI never has to enforce tenancy itself. Signing out and entering a different
token switches restaurants. This makes the multi-tenant story demonstrable in
menu-admin itself: token A shows Ember & Oak's menu, token B shows the second
restaurant's fixtures, and neither can touch the other's data.

Deliberately left out: accounts, sessions, and persistence — the token lives in
component state only, so a page refresh signs you out. The typed-in token stands in
for what a real login flow would hand the app; everything downstream of
token-in-hand is real and enforced. Also deliberately not built: a restaurant
picker — one token maps to exactly one restaurant (a known limitation, noted in
CLAUDE.md's decision log), so there is nothing to pick.

