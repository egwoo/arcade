import CoreGraphics
import Foundation

enum Spell: Int, CaseIterable, Identifiable {
    case lumos, incendio, protego, aguamenti, glacius, leviosa
    var id: Int { rawValue }
    var name: String { ["Lumos", "Incendio", "Protego", "Aguamenti", "Glacius", "Wingardium Leviosa"][id] }
    var shortName: String { self == .leviosa ? "Leviosa" : name }
    var hint: String {
        [
            "Zigzag down like a lightning bolt.", "Rise to a peak and sweep down.",
            "Draw a circle in either direction.",
            "Draw a wave, up first and then down.", "Sweep down and up in a V.",
            "Swish right and flick straight up.",
        ][id]
    }
    var shape: [CGPoint] {
        switch self {
        case .lumos:
            return [
                CGPoint(x: 44, y: -88), CGPoint(x: -43, y: 6), CGPoint(x: 40, y: -6), CGPoint(x: -44, y: 88),
            ]
        case .incendio: return [CGPoint(x: -81, y: 61), CGPoint(x: 0, y: -68), CGPoint(x: 81, y: 61)]
        case .glacius: return [CGPoint(x: -81, y: -61), CGPoint(x: 0, y: 68), CGPoint(x: 81, y: -61)]
        case .leviosa:
            return [
                CGPoint(x: -88, y: 32), CGPoint(x: -48, y: 46), CGPoint(x: 0, y: 52),
                CGPoint(x: 32, y: 49), CGPoint(x: 58, y: 37), CGPoint(x: 67, y: 14), CGPoint(x: 68, y: -76),
            ]
        case .protego, .aguamenti:
            return (0...60).map { i in
                let t = Double(i) / 60
                let a = 2 * Double.pi * t
                if self == .protego { return CGPoint(x: 76 * sin(a), y: -76 * cos(a)) }
                return CGPoint(x: 192 * t - 96, y: -44 * sin(a))
            }
        }
    }
}

enum GestureMatch {
    static func sample(_ points: [CGPoint], count: Int = 40) -> [CGPoint] {
        guard points.count > 1 else { return points }
        var lengths = [0.0]
        for i in 1..<points.count {
            lengths.append(lengths[i - 1] + points[i].distance(to: points[i - 1]))
        }
        var j = 1
        return (0..<count).map { i in
            let d = Double(i) * lengths[points.count - 1] / Double(count - 1)
            while j < points.count - 1 && lengths[j] < d { j += 1 }
            let t = (d - lengths[j - 1]) / max(0.00001, lengths[j] - lengths[j - 1])
            let a = points[j - 1]
            let b = points[j]
            return CGPoint(x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t)
        }
    }
    static func normalize(_ points: [CGPoint], minimum: Double = 1) -> [CGPoint]? {
        guard points.count >= 3 else { return nil }
        var bounds = CGRect(origin: points[0], size: .zero)
        for p in points { bounds = bounds.union(CGRect(origin: p, size: .zero)) }
        let span = max(bounds.width, bounds.height)
        guard span >= minimum, min(bounds.width, bounds.height) >= 0.18 * span else { return nil }
        let sx = 0.65 * bounds.width + 0.35 * span
        let sy = 0.65 * bounds.height + 0.35 * span
        let normalized = points.map { CGPoint(x: ($0.x - bounds.midX) / sx, y: ($0.y - bounds.midY) / sy) }
        return sample(normalized)
    }
    private static let guides = Spell.allCases.map { normalize($0.shape)! }
    static func spell(_ points: [CGPoint], minimum: Double = 26) -> Spell? {
        guard let input = normalize(points, minimum: minimum) else { return nil }
        let a = input[0]
        let b = input[input.count - 1]
        let dx = b.x - a.x
        let dy = b.y - a.y
        var bend: CGFloat = 0
        for p in input {
            let cross = (p.x - a.x) * dy - (p.y - a.y) * dx
            bend = max(bend, abs(cross))
        }
        if a.distance(to: b) > 0.45 && bend < 0.14 { return nil }
        let reversed = Array(input.reversed())
        var lowest = 0.167
        var match: Spell?
        for spell in Spell.allCases {
            let guide = guides[spell.id]
            let loop = spell == .protego
            if loop && input[0].distance(to: input[input.count - 1]) > 0.42 { continue }
            for offset in 0..<(loop ? guide.count - 1 : 1) {
                var forward = 0.0
                var backward = 0.0
                for i in input.indices {
                    let p = guide[loop ? (i + offset) % (guide.count - 1) : i]
                    forward += input[i].distance(to: p)
                    backward += reversed[i].distance(to: p)
                }
                let error = min(forward, backward) / Double(guide.count)
                if error < lowest {
                    lowest = error
                    match = spell
                }
            }
        }
        return match
    }
}

struct AirStroke {
    enum Phase { case seeking, waiting, ready, drawing }
    private(set) var phase: Phase = .seeking
    private(set) var path = [CGPoint]()
    private var anchor = CGPoint.zero
    private var previous: Double?
    private var still = 0.0
    private var started = 0.0

    mutating func advance(_ tip: CGPoint?, time: Double) -> [CGPoint]? {
        if let previous, time - previous > 0.23 { self = AirStroke() }
        guard let tip else { return nil }
        if let previous, time - previous > 0.10 { still = time }
        previous = time
        let distance = tip.distance(to: anchor)
        switch phase {
        case .seeking:
            anchor = tip
            still = time
            phase = .waiting
        case .waiting:
            if distance > 5.5 {
                anchor = tip
                still = time
            } else {
                // Keep the starting point centered through tip jitter while arming.
                anchor.x += (tip.x - anchor.x) * 0.15
                anchor.y += (tip.y - anchor.y) * 0.15
            }
            if time - still >= 0.35 { phase = .ready }
        case .ready:
            if distance > 7.5 {
                phase = .drawing
                path = [anchor, tip]
                anchor = tip
                started = time
                still = time
            }
        case .drawing:
            if let end = path.last, tip.distance(to: end) > 2.8 { path.append(tip) }
            if distance > 4.5 {
                anchor = tip
                still = time
            }
            if time - started > 5 {
                self = AirStroke()
                return nil
            }
            if time - still >= 0.46 {
                let completed = path
                self = AirStroke()
                return completed
            }
        }
        return nil
    }
}

// Deterministic camera substitute for the simulator. It supplies pixels and depths,
// never a spell result. A second, higher-contrast stripe sits on the wall.
enum SampleWand {
    static let steps = 65
    static func point(_ spell: Spell, step: Int) -> CGPoint {
        let p = GestureMatch.sample(spell.shape, count: 34)[min(33, max(0, step - 14))]
        return CGPoint(x: 160 + p.x * 0.71, y: 193 + p.y * 0.71)
    }
    static func frame(
        _ spell: Spell, step: Int, distance: Float? = 0.48,
        contrast: Int = 75, backgroundStripe: Bool = true
    ) -> WandFrame {
        let w = 320
        let h = 424
        var frame = WandFrame(width: w, height: h, time: Double(step) / 30)
        frame.luma = Array(repeating: 195, count: w * h)
        var z = [Float](repeating: 1.4, count: w * h)
        let p = point(spell, step: step)
        let slope = (230 - p.x) / (355 - p.y)
        if backgroundStripe {
            for y in 193..<360 {
                for x in 157...163 { frame.luma[y * w + x] = 20 }
            }
        }
        for row in Int(p.y.rounded())..<358 {
            let col = Int((p.x + slope * (Double(row) - p.y)).rounded())
            let radius = row > 315 ? 7 : 2
            for x in (col - radius)...(col + radius) {
                frame.luma[row * w + x] = UInt8(clamping: 195 - contrast)
                z[row * w + x] = distance ?? .nan
            }
        }
        frame.meters = z
        return frame
    }
}
