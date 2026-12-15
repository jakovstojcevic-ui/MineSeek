# MineSeek — Local Development Setup

This guide prepares the project on a Windows laptop. It does not require Replit.

## Requirements

- Git for Windows
- Node.js 22 or newer (use the current LTS release compatible with the repository)
- Corepack (included with modern Node.js installations)
- VS Code or another editor
- A GitHub account with access to `jakovstojcevic-ui/MineSeek`

The repository pins pnpm 10.26.1 in its root `package.json`.

## 1. Install/check tools

Open PowerShell and check:

```powershell
node --version
corepack --version
git --version
```

Node should report version 22 or newer. If Git or Node is missing, install it from its official website, then reopen PowerShell.

## 2. Clone the project

Choose a folder for projects, then run:

```powershell
cd $HOME\Documents
git clone https://github.com/jakovstojcevic-ui/MineSeek.git
cd MineSeek
```

## 3. Activate the pinned pnpm version and install dependencies

```powershell
corepack enable
corepack prepare pnpm@10.26.1 --activate
pnpm --version
pnpm install --no-frozen-lockfile
```

The pnpm version should be 10.26.1. The current lockfile needs a refresh before frozen installs can be enabled; use the command above for now.

## 4. Verify before editing

```powershell
pnpm typecheck
pnpm build
```

Both commands should finish successfully. If one fails, copy the full error output for the coding agent; do not randomly change dependencies.

## 5. Start the development server

```powershell
pnpm dev
```

Vite prints a local address, usually `http://localhost:5173`. Open the address in a browser. Stop the server with Ctrl+C in PowerShell.

## 6. Open in VS Code

From the repository folder:

```powershell
code .
```

If the `code` command is not recognized, open VS Code manually and choose File → Open Folder → MineSeek.

## 7. Start a safe coding session

Before making changes:

```powershell
git status
git switch -c feature/short-task-name
```

Use a new branch name for each task. Do not work directly on `main`.

Give the AI coding agent one focused task from `docs/DEVELOPMENT_ROADMAP.md`. Tell it to read `AGENTS.md`, inspect the code first, explain its plan, make small changes, and run the checks.

## Environment variables and Supabase

The frontend is not yet connected to Supabase, so the first local startup should not require Supabase credentials. When Phase 1 is implemented, obtain the project URL and publishable/anon key from the Supabase dashboard and put them in the local environment file specified by the implementation. Never paste secrets into chat, commit them, or expose a service-role key in browser code.

## Troubleshooting

- **pnpm not found:** run `corepack enable`, reopen PowerShell, and check `pnpm --version`.
- **Install/build error:** copy the complete terminal output; do not delete the lockfile or upgrade packages blindly.
- **Port already in use:** stop the other Vite process with Ctrl+C or use the alternate port Vite offers.
- **Git asks for authentication:** use GitHub's official sign-in flow; never put a password or personal access token in a repository URL.
