# CLAUDE.md - AI Assistant Guide for bolt.diy

> **Last Updated:** 2025-11-24
> **Version:** 0.0.3
> **Purpose:** Comprehensive guide for AI assistants working with the bolt.diy codebase

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture Overview](#architecture-overview)
3. [Directory Structure](#directory-structure)
4. [Development Setup](#development-setup)
5. [Technology Stack](#technology-stack)
6. [State Management](#state-management)
7. [LLM Integration System](#llm-integration-system)
8. [Action System & Artifacts](#action-system--artifacts)
9. [WebContainer & Terminal](#webcontainer--terminal)
10. [File System Handling](#file-system-handling)
11. [Coding Conventions](#coding-conventions)
12. [Testing](#testing)
13. [Common Development Tasks](#common-development-tasks)
14. [Key Files Reference](#key-files-reference)
15. [Gotchas & Limitations](#gotchas--limitations)
16. [Contributing Guidelines](#contributing-guidelines)

---

## Project Overview

**bolt.diy** (formerly oTToDev) is an AI-powered full-stack web development platform that runs entirely in the browser. It allows users to prompt, run, edit, and deploy full-stack applications using various LLM providers.

### Key Capabilities
- **Multi-LLM Support**: 15+ providers (OpenAI, Anthropic, Google, Ollama, etc.)
- **In-Browser Execution**: Uses WebContainer API for Node.js runtime in browser
- **Real-time Code Editing**: CodeMirror 6-based editor with syntax highlighting
- **Live Preview**: Instant preview of web applications
- **Terminal Integration**: Interactive terminal and command execution
- **Git Integration**: Push to GitHub, clone repositories
- **File Operations**: Full CRUD on files and folders

### Core Architecture Paradigm
- **Frontend**: React + Remix (SSR framework)
- **Runtime**: Cloudflare Workers/Pages (serverless)
- **Execution Environment**: WebContainer (in-browser Node.js)
- **State Management**: Nanostores (reactive atom-based)
- **Styling**: UnoCSS (atomic CSS)

---

## Architecture Overview

### High-Level Flow

```
User Input → Chat Interface → LLM API → Stream Parser → Action Runner → WebContainer
                                                              ↓
                                                        File System
                                                              ↓
                                                      Editor + Preview
```

### Component Interaction

1. **User sends message** → `Chat.client.tsx`
2. **Streams to LLM API** → `/app/routes/api.chat.ts`
3. **LLM responds with artifacts** → Parsed by `StreamingMessageParser`
4. **Actions extracted** → Queued in `ActionRunner`
5. **Actions executed** → WebContainer API (files, shell commands)
6. **File changes detected** → `FilesStore` via watchers
7. **Editor updates** → `EditorStore` syncs documents
8. **Preview refreshes** → Automatic HMR

---

## Directory Structure

```
/home/user/bolt.diy/
├── app/                          # Main application code
│   ├── components/               # React components
│   │   ├── chat/                # Chat interface components
│   │   ├── workbench/           # Editor, preview, terminal
│   │   ├── editor/              # CodeMirror editor
│   │   ├── settings/            # Settings panels
│   │   ├── ui/                  # Reusable UI components
│   │   ├── sidebar/             # Sidebar components
│   │   └── header/              # Header components
│   ├── lib/                     # Core libraries
│   │   ├── .server/             # Server-only code
│   │   │   └── llm/             # LLM provider integrations
│   │   ├── common/              # Shared utilities
│   │   ├── persistence/         # IndexedDB persistence
│   │   ├── runtime/             # Action runner, message parser
│   │   ├── stores/              # Nanostores state management
│   │   └── webcontainer/        # WebContainer initialization
│   ├── routes/                  # Remix file-based routing
│   │   ├── _index.tsx           # Home page
│   │   ├── chat.$id.tsx         # Chat by ID
│   │   ├── api.chat.ts          # LLM streaming endpoint
│   │   ├── api.models.ts        # Model list endpoint
│   │   └── api.enhancer.ts      # Prompt enhancement endpoint
│   ├── styles/                  # SCSS stylesheets
│   ├── types/                   # TypeScript types
│   └── utils/                   # Utility functions
├── public/                       # Static assets
├── docs/                         # Documentation site
├── functions/                    # Cloudflare Functions
├── .github/                      # GitHub Actions workflows
├── package.json                  # Dependencies and scripts
├── vite.config.ts               # Vite configuration
├── tsconfig.json                # TypeScript configuration
├── wrangler.toml                # Cloudflare Workers config
├── Dockerfile                    # Docker configuration
└── docker-compose.yaml          # Docker Compose setup
```

### Important Subdirectories

- **`/app/lib/.server/`**: Server-side only code (runs in Cloudflare Workers)
- **`/app/lib/stores/`**: Nanostores for reactive state management
- **`/app/lib/runtime/`**: Core runtime logic (action execution, message parsing)
- **`/app/components/chat/`**: Chat interface and related components
- **`/app/components/workbench/`**: Code editor, preview, terminal

---

## Development Setup

### Prerequisites

- **Node.js**: >= 18.18.0
- **Package Manager**: pnpm (recommended)
- **Browser**: Chrome Canary (for local development)

### Installation Steps

```bash
# Clone repository
git clone https://github.com/stackblitz-labs/bolt.diy
cd bolt.diy

# Install dependencies
pnpm install

# Copy environment variables
cp .env.example .env.local

# Configure API keys in .env.local (optional - can also use UI)
# OPENAI_API_KEY=xxx
# ANTHROPIC_API_KEY=xxx
# etc.

# Start development server
pnpm run dev
```

### Available Scripts

```bash
pnpm run dev            # Start dev server (Remix + Vite)
pnpm run build          # Production build
pnpm run start          # Run production build locally (Wrangler)
pnpm run preview        # Build + start
pnpm test               # Run tests (Vitest)
pnpm run test:watch     # Watch mode tests
pnpm run typecheck      # TypeScript type checking
pnpm run lint           # Run ESLint
pnpm run lint:fix       # Fix linting issues
pnpm run deploy         # Deploy to Cloudflare Pages
```

### Docker Setup

```bash
# Build Docker image
pnpm run dockerbuild

# Run with Docker Compose
docker-compose --profile development up
```

---

## Technology Stack

### Frontend Framework
- **React** 18.3.1 - UI library
- **Remix** 2.15.0 - Full-stack web framework (SSR)
- **Vite** 5.4.11 - Build tool and dev server
- **TypeScript** 5.7.2 - Type safety

### UI & Styling
- **UnoCSS** 0.61.9 - Atomic CSS engine
- **Radix UI** - Accessible component primitives (Dialog, Dropdown, Tooltip, etc.)
- **Framer Motion** 11.12.0 - Animation library
- **Heroicons** - Icon set

### Code Editor
- **CodeMirror** 6.x - Extensible code editor
  - Language support: JS, TS, Python, HTML, CSS, Markdown, etc.
  - VS Code theme
  - Autocomplete, search, commands

### Terminal
- **xterm.js** 5.5.0 - Terminal emulator
  - Addon: fit, web-links
  - Custom shell integration via `BoltShell`

### Runtime Environment
- **@webcontainer/api** 1.3.0 - In-browser Node.js runtime
  - Full Node.js API support
  - File system virtualization
  - Process execution

### LLM Integration
- **Vercel AI SDK** 4.0.13 - Unified LLM interface
- **Provider SDKs**:
  - `@ai-sdk/anthropic` - Claude models
  - `@ai-sdk/openai` - GPT models
  - `@ai-sdk/google` - Gemini models
  - `@ai-sdk/mistral` - Mistral models
  - `@ai-sdk/cohere` - Cohere models
  - `@openrouter/ai-sdk-provider` - OpenRouter
  - `ollama-ai-provider` - Local Ollama

### State Management
- **Nanostores** 0.10.3 - Atomic state management
  - `@nanostores/react` - React bindings

### Utilities
- **isomorphic-git** 1.27.2 - Git operations in browser
- **diff** 5.2.0 - File diffing
- **date-fns** 3.6.0 - Date utilities
- **js-cookie** 3.0.5 - Cookie management
- **jszip** 3.10.1 - ZIP file generation
- **react-markdown** 9.0.1 - Markdown rendering
- **shiki** 1.24.0 - Syntax highlighting

### Deployment Platform
- **Cloudflare Workers** - Serverless runtime
- **Cloudflare Pages** - Static hosting with edge functions
- **Wrangler** 3.91.0 - Cloudflare CLI

---

## State Management

bolt.diy uses **Nanostores** for reactive state management. Stores are organized by domain.

### Store Architecture

#### 1. **Workbench Store** (`/app/lib/stores/workbench.ts`)
Central orchestrator for the application workspace.

```typescript
// Key responsibilities:
- Artifact management (AI-generated projects)
- Action execution queue
- File operations (save, download, sync)
- GitHub integration
- Preview management
```

**Key atoms/maps:**
- `artifacts` - Map of all artifacts
- `showWorkbench` - Workbench visibility
- `currentView` - Current workbench view

#### 2. **Files Store** (`/app/lib/stores/files.ts`)
Manages file system state from WebContainer.

```typescript
// Key responsibilities:
- File tree state
- File watching
- Modification tracking
- Binary file detection
- File content caching
```

**Key atoms/maps:**
- `filesStore` - Map of file paths to content
- `selectedFile` - Currently selected file

#### 3. **Editor Store** (`/app/lib/stores/editor.ts`)
Manages editor documents and state.

```typescript
// Key responsibilities:
- Document cache
- Current file selection
- Scroll position tracking
- Content synchronization
```

**Key atoms/maps:**
- `editorStore` - Map of documents
- `currentDocument` - Active document

#### 4. **Terminal Store** (`/app/lib/stores/terminal.ts`)
Terminal visibility and instance management.

```typescript
// Key atoms:
- showTerminal - Terminal panel visibility
- terminalStore - Terminal instance reference
```

#### 5. **Chat Store** (`/app/lib/stores/chat.ts`)
Chat session state.

```typescript
// Key atoms:
- chatStore - Chat started state
- abortStore - Request abort state
```

#### 6. **Settings Store** (`/app/lib/stores/settings.ts`)
User preferences.

#### 7. **Theme Store** (`/app/lib/stores/theme.ts`)
Light/dark theme preference.

#### 8. **Logs Store** (`/app/lib/stores/logs.ts`)
Application event logging.

### Store Pattern Example

```typescript
import { atom, map } from 'nanostores';

// Atom for primitive values
export const showWorkbench = atom<boolean>(false);

// Map for object state
export const filesStore = map<Record<string, string>>({});

// Usage in React
import { useStore } from '@nanostores/react';
const isVisible = useStore(showWorkbench);
const files = useStore(filesStore);

// Update values
showWorkbench.set(true);
filesStore.setKey('file.txt', 'content');
```

---

## LLM Integration System

### Supported Providers (15 Total)

| Provider | Models | API Key Required | Notes |
|----------|--------|-----------------|-------|
| **Anthropic** | Claude 3.5 Sonnet, etc. | Yes | Prompt caching supported |
| **OpenAI** | GPT-4, GPT-3.5, etc. | Yes | - |
| **Google** | Gemini Pro, Flash | Yes | - |
| **Groq** | Llama, Mixtral | Yes | Fast inference |
| **OpenRouter** | 100+ models | Yes | Unified API |
| **Ollama** | Local models | No | Requires local server |
| **LMStudio** | Local models | No | Requires LM Studio |
| **Mistral** | Mistral models | Yes | - |
| **Cohere** | Command models | Yes | - |
| **DeepSeek** | DeepSeek Coder | Yes | - |
| **xAI** | Grok | Yes | - |
| **Perplexity** | Sonar models | Yes | - |
| **Together AI** | Various models | Yes | - |
| **HuggingFace** | Inference API | Yes | - |
| **OpenAI-Like** | Generic compatible | Varies | Custom base URL |

### Provider Configuration

**Location**: `/app/lib/.server/llm/`

**Key Files**:
- `model.ts` - Model factory functions
- `stream-text.ts` - Main streaming logic
- `api-key.ts` - API key management
- `constants.ts` - MAX_TOKENS config

**Model Definition**: `/app/utils/constants.ts`

```typescript
export const PROVIDER_LIST: ProviderInfo[] = [
  {
    name: 'Anthropic',
    staticModels: [
      { name: 'claude-3-5-sonnet-latest', ... }
    ]
  },
  // ... more providers
];
```

### API Key Management

API keys can be configured in two ways:

1. **Environment Variables** (`.env.local`):
```bash
ANTHROPIC_API_KEY=xxx
OPENAI_API_KEY=xxx
GROQ_API_KEY=xxx
```

2. **UI Configuration** (stored in cookies):
   - Click pencil icon next to provider in model selector
   - Keys stored in browser cookies
   - Per-provider base URL configuration

### Streaming Flow

```
User Message → api.chat.ts → getSystemPrompt() → streamText()
                                    ↓
                          Inject file context (diffs)
                                    ↓
                          LLM streams response
                                    ↓
                          StreamingMessageParser
                                    ↓
                          Extract <boltArtifact> + <boltAction>
                                    ↓
                          ActionRunner executes
```

### Prompt System

**Main Prompt**: `/app/lib/common/prompts/prompts.ts`

Key sections:
- **System Constraints**: WebContainer limitations (no native binaries, no pip, etc.)
- **Code Formatting**: 2-space indentation
- **Message Formatting**: Allowed HTML elements
- **Diff Spec**: GNU unified diff format explanation
- **Chain of Thought**: Brief planning before implementation
- **Artifact Instructions**: How to structure responses

**Prompt Library**: `/app/lib/common/prompt-library.ts`
- `default` - Standard prompt
- `optimized` - Enhanced prompt for better results

### Token Management

- **Max Tokens**: Defined in `/app/lib/.server/llm/constants.ts`
- **Auto-continuation**: If response hits max tokens, automatically continues
- **Token Usage Tracking**: Displayed in UI per model

---

## Action System & Artifacts

### Artifact Structure

LLMs respond with **artifacts** containing **actions** to execute.

```xml
<boltArtifact id="project-id" title="Project Title">
  <boltAction type="file" filePath="index.html">
    <!-- File content -->
  </boltAction>

  <boltAction type="shell">
    npm install && npm run dev
  </boltAction>

  <boltAction type="start">
    npm run dev
  </boltAction>
</boltArtifact>
```

### Action Types

**Defined in**: `/app/types/actions.ts`

```typescript
type ActionType = 'file' | 'shell' | 'start';

interface FileAction {
  type: 'file';
  filePath: string;
  content: string;
}

interface ShellAction {
  type: 'shell';
  content: string; // Command to run
}

interface StartAction {
  type: 'start';
  content: string; // Dev server command
}
```

### Action Execution Flow

**Location**: `/app/lib/runtime/action-runner.ts`

```typescript
class ActionRunner {
  addAction(data: ActionCallbackData)    // Queue action
  runAction(data: ActionCallbackData)    // Execute action
  #executeAction(actionId: string)       // Internal execution
}
```

**Action States**:
- `pending` - Queued
- `running` - Currently executing
- `complete` - Finished successfully
- `aborted` - User cancelled
- `failed` - Error occurred

**Execution Order**:
1. Actions execute sequentially (not parallel)
2. File actions write to WebContainer FS
3. Shell actions run via `BoltShell`
4. Start actions initiate dev server

### Message Parser

**Location**: `/app/lib/runtime/message-parser.ts`

Parses streaming LLM responses to extract artifacts and actions.

```typescript
class StreamingMessageParser {
  parse(chunk: string): void  // Parse incoming chunks
}
```

Extracts:
- `<boltArtifact>` tags → Create artifact
- `<boltAction>` tags → Queue actions
- Regular text → Display as message

---

## WebContainer & Terminal

### WebContainer API

**Location**: `/app/lib/webcontainer/index.ts`

WebContainer provides an in-browser Node.js runtime.

```typescript
const webcontainer = await WebContainer.boot({
  workdirName: 'project'
});
```

**Capabilities**:
- File system operations (read, write, mkdir, rm, etc.)
- Process execution (spawn shell commands)
- Port forwarding (preview URLs)
- Watch file changes

**Limitations**:
- No native binaries (no C/C++ compilation)
- Python limited to standard library (no pip)
- No git binary (use isomorphic-git instead)
- No full Linux shell (limited command set)

### Terminal Implementation

**Components**:
- `/app/components/workbench/terminal/Terminal.tsx` - xterm.js wrapper
- `/app/utils/shell.ts` - `BoltShell` class

#### BoltShell Class

```typescript
class BoltShell {
  async init()                          // Initialize shell
  async executeCommand(command: string) // Run command
  get terminal()                        // xterm.js instance
}
```

**Features**:
- Interactive shell with data streaming
- Command execution with exit codes
- Process state detection (via OSC codes)
- Command history

**Terminal Types**:
1. **Bolt Terminal** - For AI-executed actions
2. **Interactive Terminal** - User-controlled shell

### File System Watching

**Location**: `/app/lib/stores/files.ts`

```typescript
// Watch WebContainer file changes
watcher.on('change', (events) => {
  // Update file store
  // Trigger editor refresh
  // Compute diffs for modified files
});
```

---

## File System Handling

### FilesStore

**Location**: `/app/lib/stores/files.ts`

Manages file state from WebContainer.

```typescript
class FilesStore {
  getFileModifications(): FileMap  // Get modified files
  resetFileModifications(): void   // Clear modifications

  // Private methods
  #processFileEvent(event)         // Handle file changes
  #updateFile(path, content)       // Update file content
}
```

**Features**:
- Real-time file watching
- Binary file detection (`istextorbinary`)
- UTF-8 decoding with fallback
- Modification tracking for diffs
- File tree state management

### Diff Computation

**Location**: `/app/utils/diff.ts`

Computes GNU unified diffs for modified files.

```typescript
export function createFileDiff(
  originalContent: string,
  modifiedContent: string
): string
```

**Used for**:
- Injecting file context into LLM prompts
- Showing user changes to AI

### File Operations

All file operations go through WebContainer API:

```typescript
// Read file
const content = await webcontainer.fs.readFile('/path/to/file', 'utf-8');

// Write file
await webcontainer.fs.writeFile('/path/to/file', content);

// Create directory
await webcontainer.fs.mkdir('/path/to/dir', { recursive: true });

// Remove file
await webcontainer.fs.rm('/path/to/file');
```

---

## Coding Conventions

### ESLint Configuration

**Location**: `/eslint.config.mjs`

**Key Rules**:
- Semicolons required
- Unix line endings (LF)
- 2-space indentation
- No `eval()`
- Consistent return statements
- No relative imports (use `~/` alias)
- Array/object spacing
- Arrow function spacing

### TypeScript

**Location**: `/tsconfig.json`

**Configuration**:
- Strict mode enabled
- Path alias: `~/*` → `./app/*`
- Target: ESNext
- Module: ESNext with Bundler resolution

**Type Safety**:
- No `ts-ignore` (except legacy code)
- Explicit return types for exported functions
- Interface over type when possible

### File Naming

- **React Components**: `PascalCase.tsx`
- **Utilities**: `camelCase.ts`
- **Types**: `camelCase.ts`
- **Client-only**: `*.client.tsx`
- **Server-only**: `*.server.ts` or in `.server/` directory
- **Tests**: `*.spec.ts`

### React Patterns

**Functional Components with Hooks**:
```typescript
export function MyComponent({ prop }: Props) {
  const [state, setState] = useState();

  return <div>{prop}</div>;
}
```

**Memoization**:
```typescript
import { memo } from 'react';

export const MyComponent = memo(({ prop }: Props) => {
  return <div>{prop}</div>;
});
```

**Store Usage**:
```typescript
import { useStore } from '@nanostores/react';
import { myStore } from '~/lib/stores/my-store';

export function MyComponent() {
  const value = useStore(myStore);
  return <div>{value}</div>;
}
```

### Architecture Patterns

1. **Store Pattern** - Nanostores for state
2. **Action Runner Pattern** - Queue-based execution
3. **Message Parser Pattern** - Streaming XML parsing
4. **Factory Pattern** - Model provider factories
5. **Repository Pattern** - Stores abstract data access
6. **Observer Pattern** - Reactive stores

### Code Style

- **Keep functions focused and small**
- **Extract complex logic into utilities**
- **Comment complex algorithms** (but code should be self-documenting)
- **Use meaningful variable names**
- **Prefer functional over imperative**
- **No premature optimization**

### Import Order (Convention)

```typescript
// 1. External libraries
import React from 'react';
import { atom } from 'nanostores';

// 2. Internal with ~ alias
import { MyComponent } from '~/components/MyComponent';
import { myUtil } from '~/utils/myUtil';

// 3. Relative imports (avoid if possible)
import { LocalComponent } from './LocalComponent';

// 4. Types
import type { MyType } from '~/types/my-type';

// 5. Styles
import styles from './styles.module.scss';
```

---

## Testing

### Test Framework

**Vitest** - Fast unit test framework

**Location**: Test files alongside source code with `.spec.ts` extension

### Running Tests

```bash
pnpm test           # Run once
pnpm test:watch     # Watch mode
```

### Test Examples

**Location**:
- `/app/utils/diff.spec.ts`
- `/app/lib/runtime/message-parser.spec.ts`
- `/app/components/chat/Markdown.spec.ts`

**Example Test**:
```typescript
import { describe, it, expect } from 'vitest';
import { myFunction } from './myFunction';

describe('myFunction', () => {
  it('should do something', () => {
    const result = myFunction('input');
    expect(result).toBe('expected output');
  });
});
```

### CI/CD

**Location**: `.github/workflows/ci.yaml`

**Pipeline**:
1. Checkout code
2. Setup Node.js + pnpm
3. Install dependencies
4. Run type checking (`pnpm run typecheck`)
5. Run tests (`pnpm test`)

**Triggers**:
- Push to `main` branch
- Pull requests

---

## Common Development Tasks

### Adding a New LLM Provider

1. **Install provider SDK**:
```bash
pnpm add @ai-sdk/newprovider
```

2. **Add to model factory** (`/app/lib/.server/llm/model.ts`):
```typescript
export function getNewProviderModel(apiKey: string, model: string) {
  const newprovider = createNewProvider({ apiKey });
  return newprovider(model);
}
```

3. **Add to constants** (`/app/utils/constants.ts`):
```typescript
export const PROVIDER_LIST: ProviderInfo[] = [
  // ... existing providers
  {
    name: 'NewProvider',
    staticModels: [
      { name: 'model-name', label: 'Model Label', ... }
    ]
  }
];
```

4. **Add API key handling** (`/app/lib/.server/llm/api-key.ts`):
```typescript
export function getAPIKey(env: Env, provider: string) {
  switch (provider) {
    case 'NewProvider':
      return env.NEWPROVIDER_API_KEY;
    // ...
  }
}
```

5. **Update .env.example**:
```bash
NEWPROVIDER_API_KEY=
```

### Adding a New Component

1. **Create component file**:
```typescript
// app/components/feature/MyComponent.tsx
export function MyComponent({ prop }: Props) {
  return <div>{prop}</div>;
}
```

2. **Add styles if needed**:
```scss
// app/styles/MyComponent.scss
.my-component {
  // styles
}
```

3. **Export from index** (if applicable):
```typescript
// app/components/feature/index.ts
export { MyComponent } from './MyComponent';
```

### Adding a New Store

1. **Create store file**:
```typescript
// app/lib/stores/my-store.ts
import { atom, map } from 'nanostores';

export const myValue = atom<string>('');
export const myMap = map<Record<string, any>>({});
```

2. **Use in component**:
```typescript
import { useStore } from '@nanostores/react';
import { myValue } from '~/lib/stores/my-store';

export function MyComponent() {
  const value = useStore(myValue);
  return <div>{value}</div>;
}
```

### Modifying the System Prompt

**Location**: `/app/lib/common/prompts/prompts.ts`

```typescript
export const getSystemPrompt = (cwd: string = WORK_DIR) => `
  You are Bolt, an expert AI assistant...

  <system_constraints>
    // Modify constraints here
  </system_constraints>

  // Add new sections as needed
`;
```

**Test changes**:
1. Restart dev server
2. Send a test prompt
3. Verify LLM follows new instructions

### Adding a New Route

Remix uses file-based routing.

1. **Create route file**:
```typescript
// app/routes/my-route.tsx
import type { LoaderFunctionArgs } from '@remix-run/cloudflare';

export async function loader({ request }: LoaderFunctionArgs) {
  return { data: 'value' };
}

export default function MyRoute() {
  return <div>My Route</div>;
}
```

2. **Route will be available at** `/my-route`

### Debugging Tips

**Enable debug logging**:
```bash
# .env.local
VITE_LOG_LEVEL=debug
```

**Use scoped logger**:
```typescript
import { createScopedLogger } from '~/utils/logger';
const logger = createScopedLogger('MyComponent');

logger.debug('Debug message');
logger.info('Info message');
logger.error('Error message');
```

**Check logs store**:
```typescript
import { logStore } from '~/lib/stores/logs';

// View logs in UI via Settings → Debug → Event Logs
```

---

## Key Files Reference

### Core Application Files

| File | Purpose |
|------|---------|
| `/app/root.tsx` | Root component with theme, logging |
| `/app/entry.client.tsx` | Client-side hydration entry |
| `/app/entry.server.tsx` | Server-side rendering entry |
| `/app/routes/_index.tsx` | Home page (chat interface) |
| `/app/routes/api.chat.ts` | LLM streaming endpoint |

### State Management

| File | Purpose |
|------|---------|
| `/app/lib/stores/workbench.ts` | Main workspace state |
| `/app/lib/stores/files.ts` | File system state |
| `/app/lib/stores/editor.ts` | Editor documents state |
| `/app/lib/stores/terminal.ts` | Terminal state |
| `/app/lib/stores/chat.ts` | Chat session state |

### Runtime & Execution

| File | Purpose |
|------|---------|
| `/app/lib/runtime/action-runner.ts` | Action execution queue |
| `/app/lib/runtime/message-parser.ts` | Stream parsing logic |
| `/app/lib/webcontainer/index.ts` | WebContainer initialization |
| `/app/utils/shell.ts` | BoltShell class |

### LLM Integration

| File | Purpose |
|------|---------|
| `/app/lib/.server/llm/model.ts` | Model factory functions |
| `/app/lib/.server/llm/stream-text.ts` | Streaming logic |
| `/app/lib/.server/llm/api-key.ts` | API key management |
| `/app/lib/common/prompts/prompts.ts` | System prompt |

### UI Components

| File | Purpose |
|------|---------|
| `/app/components/chat/Chat.client.tsx` | Main chat interface |
| `/app/components/workbench/Workbench.client.tsx` | Main workbench |
| `/app/components/editor/codemirror/CodeMirrorEditor.tsx` | Code editor |
| `/app/components/workbench/terminal/Terminal.tsx` | Terminal component |

### Configuration

| File | Purpose |
|------|---------|
| `/vite.config.ts` | Vite build configuration |
| `/tsconfig.json` | TypeScript configuration |
| `/wrangler.toml` | Cloudflare Workers config |
| `/package.json` | Dependencies and scripts |
| `/.env.example` | Environment variables template |

---

## Gotchas & Limitations

### WebContainer Limitations

❌ **Cannot run native binaries**
- No C/C++ compilation (no `g++`, `gcc`)
- No native Python packages (pip doesn't work)
- Stick to pure JavaScript/TypeScript or Python stdlib

❌ **No Git binary**
- Use `isomorphic-git` instead
- Already integrated for GitHub operations

❌ **Limited shell commands**
- Not a full Linux shell
- Only specific commands available (see system prompt)
- Prefer Node.js scripts over shell scripts

✅ **Can run**:
- Node.js and npm packages
- Python with standard library only
- WebAssembly modules
- Web servers (Vite, http-server, etc.)

### Browser Constraints

- **Local storage limits**: IndexedDB has quota limits
- **Memory**: Large projects may hit browser memory limits
- **File size**: Very large files may cause performance issues

### Development Quirks

**Chrome Canary Required**:
- Standard Chrome may have issues with WebContainer
- Chrome Canary has latest APIs and fixes

**Hot Module Replacement (HMR)**:
- Changes to stores require page refresh
- Changes to routes auto-reload
- Changes to components hot-reload

**Cloudflare Workers Runtime**:
- No Node.js APIs in server code
- Use Web APIs (fetch, Response, etc.)
- Different from Express/Koa patterns

**Cookies for API Keys**:
- Keys stored in browser cookies
- Not encrypted (use HTTPS in production)
- Cleared on logout/cookie clear

### Common Errors

**"Cannot find module"**:
- Check `tsconfig.json` path alias
- Verify import uses `~/` prefix
- Check file extension in import

**"WebContainer not booting"**:
- Check browser compatibility (use Chrome Canary)
- Clear browser cache
- Check for browser extensions blocking

**"Actions not executing"**:
- Check ActionRunner logs
- Verify artifact XML structure
- Check for action type typos

---

## Contributing Guidelines

### Before You Start

1. **Read CONTRIBUTING.md** - Full contribution guide
2. **Check existing issues** - Avoid duplicates
3. **Fork the repository**
4. **Create feature branch** from `main`

### Pull Request Process

1. **Branch naming**: `feature/my-feature` or `fix/my-fix`
2. **Commit messages**: Clear, descriptive
3. **Manual testing**: Verify all functionality works
4. **Update docs**: If adding features
5. **Pass CI checks**: Type checking + tests
6. **One PR per feature**: Keep PRs focused

### Code Review Checklist

- [ ] Code follows style guide (ESLint passes)
- [ ] No TypeScript errors (`pnpm run typecheck`)
- [ ] Tests pass (`pnpm test`)
- [ ] Manually tested in browser
- [ ] No console errors
- [ ] Documentation updated
- [ ] No unnecessary dependencies added

### Commit Convention

Use clear, descriptive commit messages:

```
feat: add support for new LLM provider
fix: resolve terminal output encoding issue
refactor: extract file operations into utility
docs: update setup instructions
chore: update dependencies
```

### Pre-commit Hooks

Husky is configured to run linting before commits.

```bash
# Setup hooks
pnpm run prepare

# Hooks will run automatically on git commit
```

### Testing Your Changes

```bash
# Type check
pnpm run typecheck

# Run tests
pnpm test

# Lint
pnpm run lint

# Build
pnpm run build

# Test production build
pnpm run preview
```

### Documentation

When adding features:
1. Update README.md if user-facing
2. Update this CLAUDE.md for architecture changes
3. Add inline code comments for complex logic
4. Update FAQ.md for common questions

---

## Additional Resources

- **Main README**: [README.md](./README.md)
- **Contributing Guide**: [CONTRIBUTING.md](./CONTRIBUTING.md)
- **FAQ**: [FAQ.md](./FAQ.md)
- **Changelog**: [changelog.md](./changelog.md)
- **Documentation Site**: [https://stackblitz-labs.github.io/bolt.diy/](https://stackblitz-labs.github.io/bolt.diy/)
- **Community**: [Think Tank on ottomator.ai](https://thinktank.ottomator.ai)

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2025-11-24 | Initial comprehensive CLAUDE.md created |

---

**Maintained by**: bolt.diy community
**For questions**: Open an issue on GitHub
**License**: MIT
