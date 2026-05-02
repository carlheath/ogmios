# README Template

Standard structure for project README files.

---

```markdown
# Project Name

> One-line description of what this project does.

[![Build Status](badge-url)](link)
[![License](badge-url)](link)

## Overview

Brief paragraph explaining:
- What problem this solves
- Who it's for
- Key features (2-3 bullet points)

## Quick Start

```bash
# Install
npm install project-name

# Run
npx project-name --help
```

## Installation

### Prerequisites

- Node.js >= 18
- npm or yarn

### Install

```bash
npm install project-name
```

### Configuration

Create `.env` file:

```env
API_KEY=your-api-key
DATABASE_URL=postgresql://...
```

## Usage

### Basic Usage

```javascript
import { something } from 'project-name';

const result = something({ option: 'value' });
console.log(result);
```

### Advanced Usage

[More complex examples with explanations]

## API Reference

### `functionName(options)`

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `option1` | `string` | Yes | Description |
| `option2` | `number` | No | Default: `10` |

**Returns:** `Promise<Result>`

**Example:**

```javascript
const result = await functionName({ option1: 'value' });
```

## Configuration

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `debug` | `boolean` | `false` | Enable debug logging |
| `timeout` | `number` | `5000` | Request timeout in ms |

## Troubleshooting

### Error: "Connection refused"

**Cause:** Database not running
**Solution:** Start database with `docker-compose up -d`

### Error: "Invalid API key"

**Cause:** Missing or incorrect API key
**Solution:** Check `.env` file has correct `API_KEY`

## Contributing

1. Fork the repo
2. Create feature branch (`git checkout -b feature/name`)
3. Commit changes (`git commit -m 'Add feature'`)
4. Push to branch (`git push origin feature/name`)
5. Open Pull Request

## License

MIT - see [LICENSE](LICENSE) for details.

## Support

- 📖 [Documentation](docs-url)
- 🐛 [Issue Tracker](issues-url)
- 💬 [Discussions](discussions-url)
```
