# Agent Dood Integration Plan

## Current verified state

- The public GitHub Pages application is a static HTML, CSS and JavaScript site.
- The current client stores its collection, prepared batches and history in browser localStorage.
- The current interface explicitly reports that Agent Dood bulk submission is not configured.
- The connected Agent Dood MCP integration can list saved posts, list tags, list posts by tag, retrieve one saved post, add/remove tags, delete a saved post, and connect another Instagram account.
- A live read test returned saved Instagram Reels successfully.
- The connected Agent Dood tool set does not currently expose a tool for submitting arbitrary Reel URLs or bulk-importing URLs.

## Integration requirements

The selected product behavior is two-way:

1. Import and synchronize Reels already saved in Agent Dood.
2. Submit newly collected Reel URLs in batches of up to 50, if Agent Dood provides a supported write endpoint.

## Recommended architecture

GitHub Pages must remain a static frontend. It must not contain Agent Dood credentials or call privileged tools using secrets embedded in browser JavaScript.

A small authenticated backend is required between the browser and Agent Dood:

- Frontend: existing GitHub Pages app.
- Backend: authenticated server-side API.
- Secrets: server-side environment variables only; never committed to GitHub or sent to the browser.
- Read path: backend requests saved posts with pagination, normalizes supported fields, and returns only the data needed by the UI.
- Write path: backend validates and deduplicates up to 50 Instagram Reel URLs, then calls a documented Agent Dood submission endpoint only after that endpoint is verified.
- UI: separate connection status, sync action, last-sync time, imported-post list, submission preview, and per-URL success/failure results.
- Safety: no automatic deletion of remote posts; no automatic sending; show a preview and require an explicit user action before submission.

## Work that can proceed now

- Design the read-only synchronization experience around the verified saved-post listing capability.
- Add pagination, loading, empty, error and retry states.
- Keep local collection data separate from remote Agent Dood posts.
- Add tests for mapping, pagination, duplicate handling and failure states.

## Blocker for live deployment

The available connected MCP tools are not a public browser API and do not provide a bulk-submit operation. The app cannot safely call the user's ChatGPT-connected MCP tools directly from GitHub Pages. Before enabling live sync from the website, we must confirm a supported Agent Dood server-to-server API or deploy a backend that can authenticate to a documented endpoint.

Do not invent an endpoint, reuse ChatGPT connector credentials, or put secrets in frontend code. If Agent Dood does not provide a supported URL-ingestion endpoint, keep submission disabled and provide a clear explanation in the UI.

## Repository note

The connected GitHub account exposes this repository as `Setdue/AgentDood-BulkImporter.` (including the final period). Confirm the canonical repository URL before sharing it externally.
