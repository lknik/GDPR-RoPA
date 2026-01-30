# Copperleaf Audit Desk

Single-user GDPR compliance tool for Record of Processing Activities (RoPA) management and requirement alignment.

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
```

## Limitations

This static version does not include:

- Automation workflows
- Backend integrations
- Multi-user support

For the full version or custom deployments, contact: me@lukaszolejnik.com

## Browser Support

- Chrome 90+
- Firefox 90+
- Safari 14+
- Edge 90+

## License

Proprietary. All rights reserved.

## Contact

Lukasz Olejnik
me@lukaszolejnik.com
