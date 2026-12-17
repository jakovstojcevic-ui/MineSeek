# MineSeek — Local Development Setup

This guide prepares the project on a Windows laptop.

## Requirements

- Git for Windows
- Node.js 22 or newer
- Corepack
- VS Code or another editor
- GitHub access to `jakovstojcevic-ui/MineSeek`

The repository pins pnpm 10.26.1 in its root `package.json`.

## 1. Install/check tools

Open PowerShell and check:

```powershell
node --version
corepack --version
git --version
```

## 2. Clone the project

```powershell
cd $HOME\Documents
git clone https://github.com/jakovstojcevic-ui/MineSeek.git
cd MineSeek
```

## 3. Activate pnpm and install dependencies

```powershell
corepack enable
corepack prepare pnpm@10.26.1 --activate
pnpm --version
pnpm install --no-frozen-lockfile
```

The lockfile/install workflow still needs a clean local verification before switching to frozen installs.

## 4. Verify before editing

```powershell
pnpm test
pnpm typecheck
pnpm build
```

The test command runs the focused Node.js regression suite. If a command fails, copy the complete terminal output; do not randomly change dependencies.

## 5. Start the development server

```powershell
pnpm dev
```

Vite prints a local address, usually `http://localhost:5173`. Stop it with Ctrl+C.

## 6. Open in VS Code

```powershell
code .
```

## 7. Start a safe coding session

```powershell
git status
git switch -c feature/short-task-name
```

Use a new feature branch for each task. Do not work directly on `main`.

## Environment variables and Supabase

The frontend reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from `artifacts/minecraft-server-discovery/.env.local`. Obtain the project URL and publishable key from Supabase. The publishable key is intended for browser use with RLS; never put the service-role key in a `VITE_*` variable, commit it, or paste it into chat.

Example local file (replace values; do not commit it):

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
```

## Troubleshooting

- **pnpm not found:** run `corepack enable`, reopen PowerShell, and check `pnpm --version`.
- **Install/build error:** copy the complete terminal output; do not delete the lockfile or upgrade packages blindly.
- **Port already in use:** stop the other Vite process with Ctrl+C.
- **Git asks for authentication:** use GitHub's official sign-in flow; never put a password or personal access token in a repository URL.
