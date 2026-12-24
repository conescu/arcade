---
name: swap
description: Swap the SaaS Arcade logo (rocket or dinosaur) and reply with the GitHub link to publish the release. Use only when the owner types /swap.
disable-model-invocation: true
---

# Swap the arcade logo

The owner runs this live on a shared screen. Be fast and quiet: no plan, no tests, no commentary.

By typing /swap, the owner approves one push to `main` of `conescu/arcade`, changing only `public/logo.js`.

1. Run `bash "${CLAUDE_SKILL_DIR}/scripts/swap.sh"` once. It swaps the logo, pushes, and prints the link.
2. Reply with exactly this, using the printed link, and nothing else:

   Done. [Publish the release](LINK)

Never publish the release: the owner does that on GitHub.

If it fails, reply with one plain sentence saying what stopped it. Never say "Done." unless the script printed a link. Don't change any other file, repository or setting.
