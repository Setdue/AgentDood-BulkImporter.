
# System Architecture

## Overview

Agent Dood Bulk Importer currently uses a client-side architecture.

## Layers

### Presentation
HTML5 provides the interface.

### Styling
CSS3 handles appearance and responsiveness.

### Application
JavaScript manages validation, collection and batch preparation.

### Storage
LocalStorage persists data in the browser.

## Data Flow

1. User supplies URLs.
2. JavaScript validates them.
3. Duplicate URLs are rejected.
4. Valid URLs enter the collection.
5. User selects up to 50 Reels.
6. A batch is prepared.
7. Data is saved locally.
8. User copies URLs for external submission.

## External Integration

Agent Dood integration is a separate planned feature.

The current application does not send batches directly
to the Agent Dood server.
