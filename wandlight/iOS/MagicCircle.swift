import SwiftUI

extension Color {
    static let parchment = Color(red: 1, green: 0.955, blue: 0.84)
    static let brass = Color(red: 1, green: 0.815, blue: 0.47)
    static let night = Color(red: 0.025, green: 0.075, blue: 0.125)
    static let mintLight = Color(red: 0.37, green: 1, blue: 0.81)
}

extension Spell {
    var symbol: String { ["sun.max", "flame", "shield", "drop", "snowflake", "wind"][id] }
    var accent: Color {
        let rgb = [0x80E6FF, 0xFFA657, 0xB49AFF, 0x54EBCF, 0x9BBFFF, 0xFFD587][id]
        return Color(
            red: Double(rgb >> 16) / 255, green: Double((rgb >> 8) & 255) / 255, blue: Double(rgb & 255) / 255
        )
    }
    var charm: String {
        [
            "Wand-lighting charm", "Fire-making spell", "Shield charm", "Water-making spell",
            "Freezing spell", "Levitation charm",
        ][id]
    }
}

struct MagicCircle: View {
    @EnvironmentObject var game: Game
    let now: Date

    var body: some View {
        Canvas { ctx, size in
            let radius = min(size.width, size.height) * 0.435
            let center = CGPoint(x: size.width / 2, y: size.height / 2)
            let scale = radius / 134.0
            let spell = game.selected
            let time = now.timeIntervalSinceReferenceDate
            let elapsed = now.timeIntervalSince(game.cast ?? .distantPast)
            let guide = spell.shape.map { CGPoint(x: center.x + $0.x * scale, y: center.y + $0.y * scale) }
            drawRing(&ctx, center, radius)
            if elapsed < 1.8 && elapsed >= 0 {
                burst(&ctx, spell, center, radius, elapsed / 1.8)
            } else {
                let trail = GestureMatch.sample(guide, count: 120)
                let t = time.truncatingRemainder(dividingBy: 2.9) / 2.9
                let index = Int(119 * min(1, t * 1.23))
                let dim = !game.touch.isEmpty || game.stroke.phase == .drawing
                glow(&ctx, guide, spell.accent, dim ? 0.32 : 0.98)
                if !dim {
                    glow(&ctx, Array(trail[max(0, index - 13)...index]), .white, 0.85)
                    spark(&ctx, trail[index], spell.accent, 10 * scale)
                }
            }
            let sensor = game.size
            func position(_ p: CGPoint) -> CGPoint {
                let factor = min(size.width / sensor.width, size.height / sensor.height)
                return CGPoint(
                    x: center.x + (p.x - sensor.width / 2) * factor,
                    y: center.y + (p.y - sensor.height / 2) * factor)
            }
            if !game.touch.isEmpty {
                glow(&ctx, game.touch, .brass, 1)
                if let tip = game.touch.last { spark(&ctx, tip, .brass, 9) }
            } else if game.mode != .off, elapsed > 1.8, now.timeIntervalSince(game.lastFrame) < 0.4 {
                let color: Color = game.stroke.phase == .ready ? .mintLight : .brass
                glow(&ctx, game.stroke.path.map(position), .brass, 1)
                if let tip = game.useDepth ? game.sample.tip : game.baseline.tip {
                    let p = position(tip)
                    ctx.stroke(disc(p, 10), with: .color(color), lineWidth: 1.3)
                    spark(&ctx, p, color, 7)
                }
            }
        }
        .contentShape(Rectangle())
        .gesture(
            DragGesture(minimumDistance: 1)
                .onChanged { value in
                    if game.mode == .demo { game.stop() }
                    if game.touch.isEmpty {
                        game.cast = nil
                        game.failed = nil
                        game.touch.append(value.startLocation)
                    }
                    game.touch.append(value.location)
                }
                .onEnded { _ in game.finish(game.touch) }
        )
        .accessibilityLabel("Spell tracing area")
    }

    private func disc(_ p: CGPoint, _ r: Double) -> Path {
        Path(ellipseIn: CGRect(x: p.x - r, y: p.y - r, width: 2 * r, height: 2 * r))
    }

    private func drawRing(_ ctx: inout GraphicsContext, _ p: CGPoint, _ r: Double) {
        let metal = GraphicsContext.Shading.color(Color.brass.opacity(0.8))
        ctx.fill(disc(p, r), with: .color(.night.opacity(0.35)))
        ctx.stroke(disc(p, r), with: metal, lineWidth: 0.9)
        ctx.stroke(disc(p, r - 5), with: metal, lineWidth: 0.55)
        ctx.stroke(disc(p, r - 18), with: .color(.brass.opacity(0.4)), lineWidth: 0.5)
        var ticks = Path()
        var jewels = Path()
        for i in 0..<120 {
            let a = Double(i) * Double.pi / 60
            func point(_ offset: Double, _ side: Double = 0) -> CGPoint {
                CGPoint(
                    x: p.x + cos(a) * (r + offset) - sin(a) * side,
                    y: p.y + sin(a) * (r + offset) + cos(a) * side)
            }
            ticks.move(to: point(-5))
            ticks.addLine(to: point(i % 5 == 0 ? -14 : -8))
            if i % 15 == 0 {
                jewels.move(to: point(-11))
                jewels.addLine(to: point(0, 5))
                jewels.addLine(to: point(10))
                jewels.addLine(to: point(0, -5))
                jewels.closeSubpath()
                ctx.fill(disc(point(0), 2), with: metal)
            }
        }
        ctx.stroke(ticks, with: metal, lineWidth: 0.55)
        ctx.stroke(jewels, with: metal, lineWidth: 1)
    }

    private func glow(_ ctx: inout GraphicsContext, _ points: [CGPoint], _ color: Color, _ alpha: Double) {
        guard points.count > 1 else { return }
        var path = Path()
        path.addLines(points)
        for (width, weight) in [(18.0, 0.065), (11.0, 0.14), (6.0, 0.52), (3.6, 0.94), (1.7, 1.0)] {
            let ink: Color = width < 2 ? .white : color
            ctx.stroke(
                path, with: .color(ink.opacity(alpha * weight)),
                style: StrokeStyle(lineWidth: width, lineCap: .round, lineJoin: .round))
        }
    }

    private func spark(_ ctx: inout GraphicsContext, _ p: CGPoint, _ color: Color, _ r: Double) {
        ctx.fill(
            disc(p, r * 2.8),
            with: .radialGradient(
                Gradient(colors: [color, .clear]),
                center: p, startRadius: 0, endRadius: r * 2.8))
        var cross = Path()
        cross.move(to: CGPoint(x: p.x - r, y: p.y))
        cross.addLine(to: CGPoint(x: p.x + r, y: p.y))
        cross.move(to: CGPoint(x: p.x, y: p.y - r))
        cross.addLine(to: CGPoint(x: p.x, y: p.y + r))
        ctx.stroke(cross, with: .color(.white), lineWidth: 1)
        ctx.fill(disc(p, r * 0.36), with: .color(.white))
    }

    private func burst(_ ctx: inout GraphicsContext, _ spell: Spell, _ c: CGPoint, _ r: Double, _ t: Double) {
        let ink = spell.accent
        let force = 1 - pow(1 - t, 3)
        ctx.opacity = min(1, (1 - t) * 3)
        let size = r * (0.25 + force)
        ctx.fill(
            disc(c, size),
            with: .radialGradient(
                Gradient(colors: [ink.opacity(0.8), ink.opacity(0.2), .clear]),
                center: c, startRadius: 0, endRadius: size))
        let center = CGPoint(x: c.x, y: c.y - (spell == .leviosa ? force * r * 0.5 : 0))
        let icon = ctx.resolve(Image(systemName: spell.symbol).renderingMode(.template))
        var tinted = icon
        tinted.shading = .color(.parchment)
        let d = r * (0.24 + 0.42 * force)
        ctx.draw(tinted, in: CGRect(x: center.x - d / 2, y: center.y - d / 2, width: d, height: d))
        for i in 0..<64 {
            let a = Double(i) * 2.39996
            let v = Double((i * 29) % 63) / 63
            let distance = r * (0.25 + v) * force
            var x = distance * cos(a)
            var y = distance * sin(a)
            switch spell {
            case .lumos: break
            case .incendio:
                x *= 0.48
                y = r * (0.7 - 1.95 * (t + v).truncatingRemainder(dividingBy: 1))
            case .protego:
                x = r * force * cos(a)
                y = r * force * sin(a)
            case .aguamenti:
                y = r * (t * t * 2.3 - t * 2.4 * v) - r * 0.19
            case .glacius:
                y = r * (2 * (v + t).truncatingRemainder(dividingBy: 1) - 1)
            case .leviosa:
                x = cos(a + 6 * t) * 0.65 * r
                y = r * (1 - 2 * (v + t).truncatingRemainder(dividingBy: 1))
            }
            let p = CGPoint(x: c.x + x, y: c.y + y)
            spark(&ctx, p, i % 4 == 0 ? .brass : ink, 2 + v * 3.4)
        }
    }
}
