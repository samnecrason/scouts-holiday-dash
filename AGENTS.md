# Scout's Holiday Dash

Scout's Holiday Dash is a mobile-first 2D browser game based on a holiday card.

## Architecture

- `index.html` contains the responsive card, Tap to Run button, and race status. `game.js` runs the game in Phaser 3.90.0, loaded from jsDelivr.
- Runtime artwork lives in `assets/scout-holiday-assets/`. The landing card layers follow `layout.json`. The preview images are visual references.
- Interface text uses the self-hosted Patrick Hand Regular font and SIL Open Font License in `assets/fonts/`.
- GitHub Pages serves the static files. Google Sites can embed the published game URL.
- Open `index.html` directly in a browser with an internet connection to preview it locally. No build tools are required.

## Milestones

| Milestone | Scope | Status |
| --- | --- | --- |
| M0 | Hello World page with a tap counter | Complete. Published on GitHub Pages. |
| M1 | Two-lane climbing race, projectile drops, and increasingly difficult levels | Complete |
| M2 | Custom artwork integration | Complete |
| M3 | Guided practice and 15-second races with increasing opponent pressure | Complete |

## Deployment

1. Push `main` to the GitHub repository with `index.html`, `game.js`, `assets/`, and `.nojekyll` at the root. The `.nojekyll` file tells GitHub Pages to serve the static files directly.
2. On GitHub, open the repository's **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select **main** and **/(root)**, then click **Save**.
3. Open the URL shown in **Settings → Pages** after publishing. On a phone, check that the whole card fits, then tap **Tap to Run** and complete practice by swiping both ways and hitting the cat with a drop. Verify that Scout reaches the bone in about 15 seconds, advances on a win, and restarts at level 1 after a loss.

GitHub Pages publishes updates automatically when changes land on `main`.

## Development principles

- Keep implementation simple.
- Avoid premature optimization.
- Work on one milestone at a time.
- Keep communication concise.
- Test changes before declaring completion.
