# Scout's Holiday Dash

Scout's Holiday Dash is a mobile-first 2D browser game based on a holiday card.

## Architecture

- `index.html` contains the responsive layout, Start button, and race status. `game.js` runs the game in Phaser 3.90.0, loaded from jsDelivr.
- GitHub Pages serves the static files. Google Sites can embed the published game URL.
- Open `index.html` directly in a browser with an internet connection to preview it locally. No build tools are required.

## Milestones

| Milestone | Scope | Status |
| --- | --- | --- |
| M0 | Hello World page with a tap counter | Complete. Published on GitHub Pages. |
| M1 | Two-lane climbing race, present drops, and increasingly difficult levels | Implemented locally |
| M2 | Custom artwork integration | Pending |
| M3 | Gameplay refinement | Pending |

## Deployment

1. Push `main` to the GitHub repository with `index.html` and `.nojekyll` at the root. The `.nojekyll` file tells GitHub Pages to serve the static files directly.
2. On GitHub, open the repository's **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select **main** and **/(root)**, then click **Save**.
3. Open the URL shown in **Settings → Pages** after publishing. On a phone, start the race, swipe to change sides, and tap to drop a present. Verify that Scout advances when reaching the bone first and restarts at level 1 if an opponent gets a full character's width ahead or reaches the bone first.

GitHub Pages publishes updates automatically when changes land on `main`.

## Development principles

- Keep implementation simple.
- Avoid premature optimization.
- Work on one milestone at a time.
- Keep communication concise.
- Test changes before declaring completion.
