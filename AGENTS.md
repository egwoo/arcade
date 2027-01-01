# Arcade navigation

Every game must have a visible, touch-friendly **Arcade** or **Back to Arcade** control that returns to the main arcade screen. Make it reachable from the title screen and during play, either directly or through Pause or the game's menu.

- Support direct links and home-screen launches. Use a relative link to the arcade root (`../` from a game folder, `./` from a root HTML game). Browser history alone is insufficient.
- Keep the exit clear of gameplay controls, phone safe areas and overlays. Check portrait and landscape.
- When adding or updating a game, test the exit by opening the game directly and tapping back to the main poster grid. Verify the deployed version too when publishing, including any service worker update.

With Playwright and Chromium installed, run `node tests/arcade-exits.cjs` to check the published games. Pass an arcade root URL ending in a slash to check another deployment. Update the test if a game uses a new menu or pause interaction.
