# Copperleaf Audit Desk

GDPR compliance tool for Record of Processing Activities (RoPA) management and requirement alignment. This is the demo.
Automation not included in this release.

## Features

- RoPA editor with structured data entry
- Deterministic alignment against GDPR requirement libraries
- Gap analysis and completeness tracking
- Risk assessment linked to processing activities
- Audit trail and export/import capabilities
- Fully client-side: all data stays in your browser (IndexedDB)

## Quick Start

```bash
npm install
npm run dev      # Development server
npm run build    # Production build (output in dist/)
```

## Requirements

- Node.js 18+
- Modern browser with IndexedDB support

## Project Structure

```
src/
├── components/     # Vue components
│   ├── app/        # Main application shell
│   └── modules/    # RoPA editing modules
├── lib/            # Domain logic
│   ├── db/         # IndexedDB layer
│   ├── domain/     # Entity definitions
│   └── ropa/       # Gap analysis engine
└── stores/         # Pinia state management

supported/          # GDPR requirement library (demo subset)
```

## Limitations

This static version does not include:

- Automation workflows
- Backend integrations
- Multi-user support
- etc.

For the full version or custom deployments, contact: me@lukaszolejnik.com


## License

Proprietary. All rights reserved.
