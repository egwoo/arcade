# Wandlight

[Open Wandlight](https://egwoo.github.io/arcade/wandlight/) on the screen you want to cast at. Pick a guide and follow its moving spark in one stroke. The motion determines the spell. Cast all six to earn the finale.

## iPhone experiment

[Build the native iPhone app](iOS/README.md) to compare mirrored front-camera video with video plus TrueDepth on the same frames. The native project includes a synthetic wand replay. Physical sensor performance is unverified. The web game below works directly in a browser.

## Choose an input

- **[Universal wand and a regular front camera](https://egwoo.github.io/arcade/wandlight/?wand=universal)** — Choose **Bare wand (beta) → Turn on camera**. Prop up your phone so it stays still. Hold the tip up against a plain, contrasting wall in good light, with a length of the shaft visible above your hand. Move it a little from side to side. Check that the green ring follows the tip, then select **Start casting**. If it follows something else, tap the tip in the preview. Increase sensitivity if a faint wand disappears. Decrease it if the camera picks up the background. Try a colored band if the wand is hard to distinguish. This mode uses the visible outline, so you need to keep the tip higher than your hand and avoid pointing straight into the camera.
- **Colored band and any wand** — Put a removable bright pink or green paper sleeve near the tip. Avoid colors that appear elsewhere in the frame. Angle the wand so you can see the sleeve. Choose **Set up wand → Turn on camera → Colored band**, tap the band in the preview and check that the ring follows it. If tracking flickers, move closer or widen the color range. If the ring follows other objects, narrow the range or choose another color.
- **Universal wand with infrared tracking** — The [reflective tip is normally tracked using infrared illumination and an IR-sensitive camera](https://www.raspberrypi.com/news/take-the-wizarding-world-of-harry-potter-home-with-you/). With a compatible camera that appears as a webcam, choose **Bright or IR tip**. Raise the threshold to ignore other bright spots or lower it to catch a faint reflection. This mode also works with a visible light-up tip against a dark background. It does not connect to Universal Play.
- **Kano Harry Potter Coding Kit (beta)** — In a browser with Web Bluetooth, choose **Set up wand → Pair Kano wand**, wake the wand and pick it in the browser. Close other wand apps first. Hold a consistent grip and tap the wand button once at center, once angled right, then once angled up from center. Choose **Start casting**. Hold the wand button to draw, then release. A quick tap recenters the pointer. Choose **Kano on** to recalibrate or disconnect. Only the Kano model has a Bluetooth integration here.
- **Mouse, pen or touch** — Drag over the scene and release. Press 1–6 to change guides or tap any spell in the spellbook.

For all camera modes, select **Start casting**. Hold still at the starting position until the spark turns green. Draw a distinct shape that spans roughly a third of the camera view, then pause for half a second without lowering the wand. The gesture may be anywhere in the frame. If you lose tracking, pause at the starting position again. Use **Wand on → Camera off** to stop.

On iPhone, the web game uses ordinary front-camera video. It has no access to Face ID or raw infrared imagery. [Apple’s native TrueDepth capture API](https://developer.apple.com/documentation/avfoundation/streaming-depth-data-from-the-truedepth-camera) provides depth maps alongside color frames. A distance map does not report how brightly the tip reflects infrared light.

Camera access is opt-in. Frames are processed locally in memory, never saved or uploaded. No microphone access is requested. The camera is released on leaving setup without starting, turning it off, hiding the page or leaving the game. Progress lasts for the current page session.

## Development

The game is static HTML, CSS and JavaScript modules. Serve the directory over HTTPS or localhost. No runtime packages, external fonts, analytics or backend. Run `node --test wandlight/test/*.mjs` from the Arcade root.

The recognizer simplifies and resamples each gesture, normalizes the stroke, then compares its shape against all six guides. Bare wand tracking searches for the upper endpoint of a thin, straight shaft by comparing brightness on both sides of it. Calibration checks that the endpoint moves. The color and infrared modes use connected components. All three use a hold–motion–hold detector. The Kano integration uses the [motion and button characteristics](https://github.com/sabas1080/kano-devices-sdk/blob/master/lib/wand.js) and [button event values](https://github.com/sabas1080/kano-devices-sdk/blob/master/demo/pointer/index.js) documented in the Kano SDK. It maps the measured orientations to your calibrated right and up directions. Hardware support has been tested with simulated video and Bluetooth data. Physical wands and real lighting conditions still need validation.

Unofficial fan project with original spell motions, generated observatory artwork, canvas effects and synthesized sound effects. Cinzel, Cormorant Garamond and Alegreya Sans are bundled under their SIL Open Font Licenses in `fonts/`.
