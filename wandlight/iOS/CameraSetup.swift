import SwiftUI

struct CameraSetup: View {
    @EnvironmentObject var game: Game
    @Environment(\.dismiss) private var dismiss
    @State private var castOnClose = false

    var body: some View {
        VStack(spacing: 0) {
            HStack {
                Text("Wand setup").font(.system(size: 30, weight: .medium, design: .serif))
                Spacer()
                Button {
                    dismiss()
                } label: {
                    Image(systemName: "xmark.circle.fill").font(.title2)
                }.accessibilityLabel("Close camera setup")
            }.padding(.bottom, 18)
            ScrollView {
                VStack(spacing: 16) {
                    Text(
                        "Prop your iPhone upright. Hold the tip above your hand, about 40–70 cm from the front camera. Try a plain wall behind you."
                    )
                    .frame(maxWidth: .infinity, alignment: .leading)
                    if game.hasCamera {
                        liveView
                        diagnostics
                    } else {
                        illustration
                        Text(
                            "TrueDepth combines video and distance readings to look for the thin shaft of your wand. It may miss the tip."
                        )
                        Text(
                            "No attachment needed. Images stay on your iPhone and are discarded after processing."
                        )
                        .foregroundStyle(Color.mintLight)
                    }
                    if let status = game.status {
                        Text(status).font(.subheadline.weight(.semibold)).foregroundStyle(Color.brass)
                    }
                    if game.hasCamera {
                        Text(
                            "Tap the tip to refocus tracking. Move it slowly and check which ring follows it. A steady ring on the wall is a false match."
                        )
                        if game.mode == .depth {
                            Picker("Cast with", selection: $game.useDepth) {
                                Text("Video + depth").tag(true)
                                Text("Video only").tag(false)
                            }.pickerStyle(.segmented)
                        }
                    } else {
                        Button("Use video only") { game.start(depth: false) }
                            .buttonStyle(.bordered).tint(Color.brass)
                        Button("Try simulated wand") { game.playSample() }
                    }
                }
                .frame(maxWidth: .infinity)
                .font(.callout)
            }
            .scrollIndicators(.hidden)
            if game.hasCamera {
                Button("Start casting") {
                    castOnClose = true
                    dismiss()
                }
                .buttonStyle(GoldButton())
                .disabled(game.preview == nil)
                .padding(.top, 10)
                Button("Turn off camera") { game.stop() }.padding(.vertical, 12)
            } else {
                Button("Try TrueDepth") { game.start(depth: true) }
                    .buttonStyle(GoldButton())
                    .padding(.vertical, 12)
            }
        }
        .padding(.horizontal, 22).padding(.top, 30)
        .foregroundStyle(Color.parchment)
        .background(
            LinearGradient(
                colors: [Color(red: 0.06, green: 0.17, blue: 0.24), .night],
                startPoint: .topLeading, endPoint: .bottomTrailing
            ).ignoresSafeArea()
        )
        .onDisappear {
            if !castOnClose && game.mode != .demo { game.stop() }
        }
    }

    private var illustration: some View {
        ZStack {
            ForEach(0..<3) { i in
                Circle().stroke(Color.brass.opacity(0.28), lineWidth: 0.7)
                    .frame(width: CGFloat(88 + 36 * i))
            }
            Image(systemName: "wand.and.stars")
                .font(.system(size: 60, weight: .light))
                .foregroundStyle(Color.brass)
                .shadow(color: .brass.opacity(0.65), radius: 12)
        }.frame(height: 175)
    }

    private var liveView: some View {
        ZStack {
            RoundedRectangle(cornerRadius: 16).fill(Color.black.opacity(0.45))
            if let image = game.preview {
                GeometryReader { geo in
                    let factor = geo.size.width / game.size.width
                    ZStack(alignment: .topLeading) {
                        Image(decorative: image, scale: 1).resizable()
                        if let p = game.baseline.tip {
                            Circle().stroke(Color.brass, lineWidth: 2)
                                .frame(width: 32, height: 32).position(x: p.x * factor, y: p.y * factor)
                        }
                        if game.mode == .depth, let p = game.sample.tip {
                            Circle().stroke(
                                Color.mintLight,
                                style: StrokeStyle(
                                    lineWidth: 2,
                                    dash: game.sample.meters == nil ? [3, 3] : [])
                            )
                            .frame(width: 21, height: 21).position(x: p.x * factor, y: p.y * factor)
                        }
                    }
                    .contentShape(Rectangle())
                    .onTapGesture { point in
                        game.seed(CGPoint(x: point.x / factor, y: point.y / factor))
                    }
                }
            } else {
                ProgressView()
            }
        }
        .aspectRatio(game.size.width / game.size.height, contentMode: .fit)
        .frame(maxHeight: 280)
        .clipShape(RoundedRectangle(cornerRadius: 16))
    }

    private var diagnostics: some View {
        VStack(alignment: .leading, spacing: 9) {
            HStack {
                Label("Video only", systemImage: "circle").foregroundStyle(Color.brass)
                Spacer()
                Text("\(game.control.coverage)% tracked")
            }
            if game.mode == .depth {
                HStack {
                    Label("Video + depth", systemImage: "circle").foregroundStyle(Color.mintLight)
                    Spacer()
                    Text("\(game.signal.coverage)% tracked")
                }
                HStack {
                    Text("Depth support")
                    Spacer()
                    if let range = game.sample.meters {
                        Text("\(Int(range*100)) cm").bold()
                    }
                    Text(game.signal.depthPresent ? "\(game.signal.support)% of frames" : "No depth frames")
                }
                Text(
                    "Solid green means the shaft appears closer than its surroundings. Dashed green uses the outline alone. Rates cover the last 60 frames and include false matches."
                )
                .font(.footnote).foregroundStyle(.white.opacity(0.78))
            }
        }
        .monospacedDigit()
        .padding(14)
        .background(Color.night.opacity(0.7), in: RoundedRectangle(cornerRadius: 14))
    }
}

private struct GoldButton: ButtonStyle {
    @Environment(\.isEnabled) private var enabled
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.headline)
            .foregroundStyle(Color.night)
            .frame(maxWidth: .infinity, minHeight: 50)
            .background(Color.brass, in: Capsule())
            .opacity(enabled ? (configuration.isPressed ? 0.7 : 1) : 0.4)
    }
}
