# Wandlight for iPhone

An experimental SwiftUI app for a bare Universal interactive wand. It looks for the upper end of a narrow shaft. It can also follow a pencil or similar object. No Bluetooth pairing or marker is needed. The app has no access to raw infrared video or Face ID data. Apple's [TrueDepth capture API](https://developer.apple.com/documentation/avfoundation/streaming-depth-data-from-the-truedepth-camera) provides synchronized video and distance maps. Physical wand tracking still needs testing on an iPhone.

## Run on your iPhone

1. Keep the entire project folder together. Open **Wandlight.xcodeproj** in Xcode on a Mac. Use an Xcode version that supports your iPhone's iOS version. The deployment target is iOS 16.
2. Add your Apple Account in Xcode settings. In the Wandlight target, choose **Signing & Capabilities**, keep automatic signing on and select your team. With a personal account, select your Personal Team. If the identifier is taken, change it to a unique value.
3. Connect and unlock your iPhone. Trust the Mac and enable Developer Mode if prompted. Choose your phone as the run destination and press **Run**. See Apple's [device setup instructions](https://developer.apple.com/documentation/xcode/running-your-app-in-simulator-or-on-a-device).
4. For a quick preview without a camera, tap **? → Try simulated wand**. The app generates pixels and depth samples for the selected spell and feeds them through the tracking code. You can also draw on the screen.

## Test the actual wand

- Set the phone upright, screen facing you. Choose **Set up wand → Try TrueDepth** and allow camera access. No microphone, account, network or photo access is needed. Camera frames are processed locally, then discarded. Close setup without starting a cast, choose **Turn off camera**, or send the app to the background to stop capture.
- Start in good light against a plain contrasting wall. Hold the tip above your hand, about 40–70 cm from the front camera. Show a length of the shaft. Pointing directly into the lens hides its outline.
- Tap the tip in the mirrored preview. Sweep it left and right, then draw a slow circle. The gold ring shows the video-only estimate. The green ring uses video plus depth. **Solid green** means the app measured a narrow foreground ridge near its estimated tip. **Dashed green** means that estimate lacks depth support.
- Watch which ring actually follows the tip. Tracked percentages count detections over the last 60 frames, including mistakes. Depth support counts frames with a consistent range along the upper shaft, at least 6.5 cm closer than both sides. A high rate on a stationary edge is a false match. If the green ring stays dashed, the phone may be seeing the wall through the thin tip.
- Choose the better tracker, then **Start casting**. Hold still until the spark turns green, draw a shape spanning about a third of the preview and pause for half a second. The gesture selects the spell independently of the guide. Try **Glacius**, a V, first.
- If the phone cannot supply depth, choose **Use video only**. Reopen the camera setup to stop or change the tracker. The iPhone simulator cannot test the physical sensor.

## Local tests

From the project directory on a Mac with Swift installed, run the following commands.

```sh
swiftc -O iOS/Tracker.swift iOS/Casting.swift iOS/Tests/main.swift -o /tmp/wandlight-tests
/tmp/wandlight-tests
```

The fixtures include a contrasting line crossing the simulated shaft, missing depth values, low contrast, dropped depth and interrupted gestures. They test the algorithm under controlled conditions. Real lighting, motion blur, occlusion and depth resolution vary.
