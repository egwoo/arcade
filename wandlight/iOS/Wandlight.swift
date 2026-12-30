import ImageIO
import SwiftUI

@main
struct WandlightApp: App {
    @StateObject private var game = Game()
    @Environment(\.scenePhase) private var scene

    var body: some Scene {
        WindowGroup {
            Observatory()
                .environmentObject(game)
                .preferredColorScheme(.dark)
                .onChange(of: scene) { if $0 == .background { game.stop() } }
                .onAppear {
                    #if targetEnvironment(simulator)
                        if ProcessInfo.processInfo.arguments.contains("-replay") {
                            game.playSample()
                        }
                        if ProcessInfo.processInfo.arguments.contains("-setup") {
                            game.setup = true
                        }
                        if ProcessInfo.processInfo.arguments.contains("-testPreview") {
                            game.setup = true
                            game.mode = .depth
                            var processor = Processor()
                            let frame = SampleWand.frame(.lumos, step: 0)
                            game.receive(processor.observe(frame, preview: true))
                            game.status = "Simulator test image"
                        }
                    #endif
                }
        }
    }
}

struct Observatory: View {
    @EnvironmentObject var game: Game
    @State private var help = false
    private static let art: CGImage? = {
        guard let url = Bundle.main.url(forResource: "observatory", withExtension: "webp"),
            let source = CGImageSourceCreateWithURL(url as CFURL, nil)
        else { return nil }
        return CGImageSourceCreateImageAtIndex(source, 0, nil)
    }()

    var body: some View {
        GeometryReader { geometry in
            let compact = geometry.size.height < 660
            VStack(spacing: compact ? 4 : 12) {
                header
                Spacer(minLength: 0)
                VStack(spacing: 4) {
                    Text("✦  " + game.selected.charm.uppercased() + "  ✦")
                        .font(.system(size: 12, weight: .semibold, design: .serif))
                        .tracking(1.7).foregroundStyle(Color.brass)
                    Text(game.selected.name)
                        .font(.system(size: compact ? 40 : 52, weight: .medium, design: .serif))
                        .lineLimit(1).minimumScaleFactor(0.56)
                }
                .padding(.horizontal, 18)
                .shadow(color: .black, radius: 5)
                TimelineView(.animation(minimumInterval: 1.0 / 30, paused: game.setup)) { clock in
                    VStack(spacing: compact ? 6 : 16) {
                        MagicCircle(now: clock.date)
                            .frame(maxWidth: 470, maxHeight: 430)
                        VStack(spacing: 6) {
                            Text(game.guidance(at: clock.date))
                                .font(.system(size: 20, weight: .semibold, design: .serif))
                                .lineLimit(1).minimumScaleFactor(0.72)
                            Text(game.selected.hint)
                                .font(.subheadline.weight(.medium))
                                .foregroundStyle(.white.opacity(0.84))
                                .lineLimit(1).minimumScaleFactor(0.8)
                        }
                        .padding(.horizontal, 16)
                        .shadow(color: .black, radius: 4)
                    }
                }
                Spacer(minLength: 0)
                book
            }
            .padding(.vertical, compact ? 4 : 10)
            .frame(width: geometry.size.width, height: geometry.size.height)
            .background {
                ZStack {
                    Color.night
                    if let art = Self.art {
                        Image(decorative: art, scale: 1).resizable().scaledToFill()
                    }
                    LinearGradient(
                        colors: [
                            .night.opacity(0.62), .clear, .night.opacity(0.1),
                            .night.opacity(0.85),
                        ], startPoint: .top, endPoint: .bottom)
                }
                .ignoresSafeArea()
            }
        }
        .foregroundStyle(Color.parchment)
        .buttonStyle(.plain)
        .sheet(
            isPresented: $game.setup,
            onDismiss: {
                if !game.hasCamera && game.mode != .demo { game.stop() }
            }
        ) {
            CameraSetup().environmentObject(game)
                .presentationDragIndicator(.visible)
        }
        .onChange(of: game.setup) { visible in game.setPreview(visible) }
        .alert("Casting spells", isPresented: $help) {
            Button("Try simulated wand") { game.playSample() }
            Button("Reset spellbook") {
                game.earned.removeAll()
                game.choose(.lumos)
            }
            Button("Close", role: .cancel) {}
        } message: {
            Text(
                "Trace any spell with a finger. For a real wand, open Set up wand. Keep the tip above your hand, pause until the spark turns green, draw a shape, then hold still for half a second. Your movement chooses the spell."
            )
        }
    }

    private var header: some View {
        HStack(spacing: 10) {
            Image(systemName: "wand.and.stars").foregroundStyle(Color.brass)
            Text("Wandlight").font(.system(size: 21, weight: .bold, design: .serif)).lineLimit(1)
                .minimumScaleFactor(0.65)
            Spacer(minLength: 0)
            Button {
                if game.mode == .demo { game.stop() }
                game.setup = true
            } label: {
                HStack(spacing: 5) {
                    Image(systemName: game.mode == .demo ? "play.circle" : "video")
                    Text(game.source).font(.subheadline.weight(.semibold)).lineLimit(1).minimumScaleFactor(
                        0.75)
                }
                .foregroundStyle(Color.brass)
                .padding(.horizontal, 13).frame(height: 41)
                .background(.ultraThinMaterial, in: Capsule())
                .overlay(Capsule().stroke(Color.brass.opacity(0.8), lineWidth: 0.8))
            }
            Button {
                help = true
            } label: {
                Image(systemName: "questionmark").frame(width: 40, height: 40)
                    .overlay(Circle().stroke(Color.brass.opacity(0.8), lineWidth: 0.8))
            }.accessibilityLabel("Help and simulation")
        }
        .padding(.horizontal, 15)
    }

    private var book: some View {
        VStack(spacing: 12) {
            HStack(spacing: 9) {
                Rectangle().fill(Color.brass.opacity(0.5)).frame(height: 0.6)
                Image(systemName: "book")
                Text("SPELLBOOK").tracking(2).fixedSize()
                Text("\(game.earned.count) / 6").fixedSize()
                Rectangle().fill(Color.brass.opacity(0.5)).frame(height: 0.6)
            }
            .font(.system(size: 12, weight: .semibold, design: .serif))
            .foregroundStyle(Color.brass)
            .padding(.horizontal, 22)
            HStack(spacing: 1) {
                ForEach(Spell.allCases) { spell in
                    spellButton(spell)
                }
            }.padding(.horizontal, 6)
        }
    }

    private func spellButton(_ spell: Spell) -> some View {
        Button {
            game.choose(spell)
        } label: {
            VStack(spacing: 7) {
                Image(systemName: spell.symbol)
                    .font(.system(size: 21, weight: .light))
                    .foregroundStyle(spell.accent)
                    .frame(width: 44, height: 44)
                    .background(Color.night.opacity(0.75), in: Circle())
                    .overlay(Circle().stroke(Color.brass.opacity(0.7), lineWidth: 0.7))
                    .overlay {
                        if spell == game.selected {
                            Circle().inset(by: -3).stroke(Color.brass, lineWidth: 1.4)
                                .shadow(color: .brass, radius: 4)
                        }
                    }
                    .overlay(alignment: .topTrailing) {
                        if game.earned.contains(spell) {
                            Image(systemName: "star.fill").font(.caption).foregroundStyle(Color.brass)
                        }
                    }
                Text(spell.shortName).font(.system(size: 11, weight: .medium, design: .serif))
                    .lineLimit(1).minimumScaleFactor(0.74)
            }
            .frame(maxWidth: .infinity)
        }
        .accessibilityLabel(spell.name + (game.earned.contains(spell) ? ", mastered" : ""))
    }
}
