SCOUT’S HOLIDAY DASH — artwork assets

The card restoration uses the original photograph; no generated replacement lettering is used. The supplied cane, Scout and Run artwork are reused unchanged in the landing preview.

holiday-card-restored.png: full original card, corrected lighting and perspective.
holiday-card-base.png: original lettering, signature and red borders on a clean paper background, ready for separate cane/Scout/button layers.
holiday-card-lettering.png: transparent lettering, signature and borders for an animated transition over paper. Use this OR the flattened base, not both.
paper-texture.png: repeatable paper texture.
candy-cane-top.png: hook with shaft start.
candy-cane-shaft.png: vertically repeatable straight shaft, derived from the original cane with minor alignment and seam blending.
landing-screen-preview.png: composed visual reference, not an interactive screen.
candy-cane-scroll-preview.png: static seam inspection (hook + three repeats).
layout.json: native asset coordinates for the landing preview and cane alignment.

The original card is narrow; maintain aspect ratio rather than stretching it. Fit responsively within the game viewport. Keep cane and character independently movable. Match the hook and shaft by their left origins and identical scale; start the shaft exactly at hook height.

No changes have been made to the game code. Test visual seams and device layouts after integrating in Phaser.
