# Getting Started

These steps apply to this repository. Complete them before starting Phase 1.

## 1. Open in the Devcontainer

This repo includes a single challenge-focused devcontainer at `.devcontainer/devcontainer.json`.

When you open the repo in a devcontainer or Codespace, the post-create setup will:

- Reset `.github/copilot-instructions.md` so the team starts fresh
- Remove any inherited sample agents and skills from `.github/`
- Remove any inherited GitHub Actions workflows from `.github/workflows/`
- Detach the `origin` remote so you do not accidentally push back to the template repo

After the container finishes building, continue with the steps below.

## 2. Manual Setup Without a Devcontainer

If you are not using a devcontainer, run the clean-start script manually.

**Linux / macOS:**

```bash
./scripts/clean-start.sh
```

**Windows (PowerShell):**

```powershell
.\scripts\clean-start.ps1
```

This performs the same reset as the devcontainer post-create step. You still need to install any project-specific dependencies yourself.

## 3. Create Your Custom Instructions

Write your own `.github/copilot-instructions.md`. At minimum include:

- Project context and architecture
- Coding standards and conventions
- Testing expectations
- Anything role-specific the team has agreed on

## 4. Create Custom Agents

Create `.md` files under `.github/agents/` for any shared team agents you want. Match them to your workflow rather than copying generic personas.

## 5. Read the Challenge Brief

Open [challenge/docs/stakeholder-brief.md](challenge/docs/stakeholder-brief.md) and review it together before sprint planning.

If you are facilitating the challenge, start with the [kickoff presentation deck](presentation/index.html). It gives the team the agenda and the full workflow before everyone splits into roles.
