
# Agent Dood Bulk Importer

A responsive web application for collecting, organising,
validating and preparing Instagram Reel URLs in batches.

## Overview

Agent Dood Bulk Importer simplifies the management of
multiple Instagram Reels.

Users can collect URLs, remove duplicates, select individual
posts and prepare batches of up to 50 links.

## Features

- Bulk URL input
- Instagram Reel URL validation
- Duplicate detection
- Collection management
- Individual and bulk selection
- 50-Reel batch limit
- TXT and CSV import
- Browser LocalStorage persistence
- Batch preparation
- Clipboard support
- Import history
- Responsive interface
- Browser-based automated test runner

## Technology Stack

- HTML5
- CSS3
- Vanilla JavaScript
- Browser LocalStorage
- Lucide icons
- Custom JavaScript testing framework

## Project Structure

```text
AgentDood-BulkImporter/
├── index.html
├── style.css
├── script.js
├── tests.html
├── tests.js
├── README.md
├── CHANGELOG.md
├── DEVELOPMENT_LOG.md
├── SECURITY.md
├── LICENSE
├── .gitignore
└── docs/
```

## Running Locally

1. Open the project in VS Code.
2. Start Live Server from index.html.
3. Open the application in your browser.

## Running Automated Tests

1. Start Live Server.
2. Open tests.html using the same server.
3. Click Run Automated Tests.
4. Review the test results.

## Usage

1. Paste Instagram Reel URLs.
2. Add them to your collection.
3. Select up to 50 Reels.
4. Prepare your batch.
5. Copy the URLs.

## Current Limitations

- No direct Instagram Saved Collection importer.
- No automatic Instagram synchronisation.
- No direct Agent Dood bulk submission.
- Data is stored locally.
- URL validation does not verify Reel availability.

## Security

See SECURITY.md.

## Development

See DEV_LOG.md.

## Testing

See TESTING.md and AUTOMATED_TESTING.md.

## Project Status

Core collection and batch preparation features are implemented.
A browser-based automated test runner is included; its results must be run and verified before release.

External Agent Dood submission remains planned.

## License

MIT License.
