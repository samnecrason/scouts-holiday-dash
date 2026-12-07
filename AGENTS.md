# Scout's Holiday Dash

Scout's Holiday Dash is a mobile-first 2D browser game based on a holiday card.

## Architecture

- M0 runs from a single `index.html` file with inline CSS and vanilla JavaScript.
- Introduce Phaser as the game engine in a later milestone.
- GitHub Pages is the planned host. Google Sites will embed the hosted game.
- M0 requires no dependencies or build tools. Open `index.html` directly in a browser to preview it locally.

## Milestones

| Milestone | Scope | Status |
| --- | --- | --- |
| M0 | Hello World page with a tap counter | Verified locally. Complete once the published page passes the same check. |
| M1 | Basic playable mechanics | Pending |
| M2 | Custom artwork integration | Pending |
| M3 | Gameplay refinement | Pending |

## Deployment

1. Push `main` to the GitHub repository with `index.html` and `.nojekyll` at the root. The `.nojekyll` file tells GitHub Pages to serve the static files directly.
2. On GitHub, open the repository's **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select **main** and **/(root)**, then click **Save**.
3. Open the URL shown in **Settings → Pages** after publishing. Check that the title and Hello World message appear and that tapping the button increments the counter on a narrow screen.

GitHub Pages publishes updates automatically when changes land on `main`.

## Development principles

- Keep implementation simple.
- Avoid premature optimization.
- Work on one milestone at a time.
- Keep communication concise.
- Test changes before declaring completion.
