# Wandlight

[Open Wandlight](https://egwoo.github.io/arcade/wandlight/) on the screen you want to cast at. Pick a guide and follow its moving spark in one stroke. The motion determines the spell. Cast all six to earn the finale.

## Choose an input

- **Ordinary webcam and any wand** — Put a removable bright pink or green paper sleeve near the tip. Avoid colors that appear elsewhere in the frame. Angle the wand so you can see the sleeve. Choose **Set up wand → Turn on camera → Colored band**, tap the band in the preview and check that the ring follows it. If tracking flickers, move closer or widen the color range. If the ring follows other objects, narrow the range or choose another color.
- **Universal interactive wand with no marker** — The [reflective tip is normally tracked using infrared illumination and an IR-sensitive camera](https://www.raspberrypi.com/news/take-the-wizarding-world-of-harry-potter-home-with-you/). With a compatible camera that appears as a webcam, choose **Bright or IR tip**. Raise the threshold to ignore other bright spots or lower it to catch a faint reflection. This mode also works with a visible light-up tip against a dark background. It does not connect to Universal Play.
- **Kano Harry Potter Coding Kit (beta)** — In a browser with Web Bluetooth, choose **Set up wand → Pair Kano wand**, wake the wand and pick it in the browser. Close other wand apps first. Hold a consistent grip and tap the wand button once at center, once angled right, then once angled up from center. Choose **Start casting**. Hold the wand button to draw, then release. A quick tap recenters the pointer. Choose **Kano on** to recalibrate or disconnect. Only the Kano model has a Bluetooth integration here.
- **Mouse, pen or touch** — Drag over the scene and release. Press 1–6 to change guides or tap any spell in the spellbook.

For either camera mode, select **Start casting**. Hold still at the starting position until the spark turns green. Draw a distinct shape that spans roughly a third of the camera view, then pause for half a second without lowering the wand. The gesture may be anywhere in the frame. If you lose tracking, pause at the starting position again. Use **Wand on → Camera off** to stop.

Camera access is opt-in. Frames are processed locally in memory, never saved or uploaded. No microphone access is requested. The camera is released on leaving setup without starting, turning it off, hiding the page or leaving the game. Progress lasts for the current page session.

## Development

The game is static HTML, CSS and JavaScript modules. Serve the directory over HTTPS or localhost. No runtime packages, external fonts, analytics or backend. Run `node --test wandlight/test/*.mjs` from the Arcade root.

The recognizer simplifies and resamples each gesture, normalizes the stroke, then compares its shape against all six guides. Camera tracking uses color or luminance, connected components and a hold–motion–hold detector. The Kano integration uses the [motion and button characteristics](https://github.com/sabas1080/kano-devices-sdk/blob/master/lib/wand.js) and [button event values](https://github.com/sabas1080/kano-devices-sdk/blob/master/demo/pointer/index.js) documented in the Kano SDK. It maps the measured orientations to your calibrated right and up directions. Hardware support has been tested with simulated video and Bluetooth data. Physical wands and real lighting conditions still need validation.

Unofficial fan project with original spell motions, generated observatory artwork, canvas effects and synthesized sound effects. Cinzel, Cormorant Garamond and Alegreya Sans are bundled under their SIL Open Font Licenses in `fonts/`.
