import CoreGraphics
import Foundation

// Portrait, mirrored, aligned planes. Distances are in metres. Invalid data stays invalid.
struct WandFrame {
    let width: Int
    let height: Int
    var luma: [UInt8]
    var meters: [Float]?
    var time: Double

    init(width: Int, height: Int, time: Double) {
        self.width = width
        self.height = height
        self.time = time
        self.luma = Array(repeating: 0, count: width * height)
    }
}

struct Reading {
    var tip: CGPoint?
    var meters: Float?
    var depthPresent: Bool
}

struct WandTracker {
    private var rows = [Int16]()
    private var last: CGPoint?
    private var previousAngle: Double?
    private var lost = 0
    private var lastDepth: Float?

    mutating func reset(near seed: CGPoint? = nil) {
        last = seed
        previousAngle = nil
        lost = 0
        lastDepth = nil
    }

    // Depth values on the background often bleed over a thin object. Only accept a
    // point if it is distinctly nearer than BOTH flanks, at the same image row.
    private func foreground(_ z: [Float], _ i: Int) -> Bool {
        let mid = z[i]
        // One missing flank pixel should not erase the entire shaft. Keep a
        // real center measurement and try the next pixel inward on either side.
        let left = z[i - 10].isFinite ? z[i - 10] : z[i - 9]
        let right = z[i + 10].isFinite ? z[i + 10] : z[i + 9]
        return mid >= 0.12 && mid <= 2.2 && left.isFinite && right.isFinite
            && left > mid + 0.065 && right > mid + 0.065
    }

    private mutating func findCenters(_ frame: WandFrame, _ depth: [Float]?) {
        let w = frame.width
        let y = frame.luma
        if rows.count != y.count { rows = Array(repeating: 0, count: y.count) }
        for row in 0..<frame.height {
            let first = row * w + 10
            let end = row * w + w - 10
            var start = 0
            var peak = 0
            for i in first...end {
                rows[i] = 0
                var response = 0
                if i < end {
                    let a = Int(y[i]) - Int(y[i - 10])
                    let b = Int(y[i]) - Int(y[i + 10])
                    // Keep narrow, contrasting stripes even if the middle has missing depth.
                    if let z = depth {
                        if foreground(z, i) { response = 90 }
                    } else if min(a, b) >= 34 {
                        response = min(a, b)
                    } else if max(a, b) <= -34 {
                        response = max(a, b)
                    }
                }
                if peak != 0 && response == 0 {
                    // Bridge a single invalid center pixel for shape detection.
                    // The range check below still requires measured samples.
                    if let z = depth, i + 1 < end, !z[i].isFinite, foreground(z, i + 1) { continue }
                    if i - start <= 15 { rows[(start + i - 1) / 2] = Int16(peak) }
                    peak = 0
                }
                if response != 0 {
                    if peak == 0 { start = i }
                    if abs(response) > abs(peak) { peak = response }
                }
            }
        }
    }

    private func near(_ i: Int) -> Int? {
        if rows[i] != 0 { return i }
        for d in 1...2 {
            if rows[i - d] != 0 { return i - d }
            if rows[i + d] != 0 { return i + d }
        }
        return nil
    }

    // Follow an upward-pointing shaft down from a candidate endpoint. Require a
    // straight continuous run. Verify range on the first part of the shaft only.
    private func score(_ frame: WandFrame, _ z: [Float]?, _ x: Int, _ y: Int, _ angle: Double)
        -> (strength: Double, range: Float?)?
    {
        let w = frame.width
        for d in [3, 6] {
            let col = x - Int((Double(d) * angle).rounded())
            if col >= 10 && col < w - 10 && near((y - d) * w + col) != nil { return nil }
        }
        var slope = angle
        var count = 0
        var gaps = 0
        var strength = 0
        var distances: [Float] = []
        for d in stride(from: 0, through: 46, by: 2) {
            let col = x + Int((Double(d) * slope).rounded())
            if col < 12 || col >= w - 12 || y + d >= frame.height { break }
            let i = (y + d) * w + col
            guard let j = near(i) else {
                gaps += 1
                if gaps > 2 { break }
                continue
            }
            gaps = 0
            count += 1
            strength += min(140, abs(Int(rows[j])))
            if d >= 10 { slope += Double(j - i) / Double(d) }
            if let z, d <= 20, j % w >= 12 && j % w < w - 12 {
                for k in [j, j - 1, j + 1] where foreground(z, k) {
                    distances.append(z[k])
                    break
                }
            }
        }
        guard count >= 11 else { return nil }
        // The first slope estimate can be off on a broken ridge. Project the
        // fitted shaft backwards to reject a gap halfway down the wand.
        var preceding = 0
        for d in 1...8 {
            let col = x - Int((Double(d) * slope).rounded())
            guard col >= 14, col < w - 14 else { break }
            let center = (y - d) * w + col
            if (-4...4).contains(where: { rows[center + $0] != 0 }) {
                preceding += 1
                if preceding >= 2 { return nil }
            }
        }
        var range: Float?
        if distances.count >= 4 {
            distances.sort()
            let median = distances[distances.count / 2]
            if distances.filter({ abs($0 - median) < 0.08 }).count >= 4 { range = median }
        }
        let quality = Double(count) + Double(strength) / 240
        return (range == nil ? quality : quality * 2.2, range)
    }

    mutating func measure(_ frame: WandFrame, useDepth: Bool = true) -> Reading {
        let w = frame.width
        let h = frame.height
        let depth = useDepth ? frame.meters : nil
        var best = Reading(depthPresent: depth != nil)
        guard w >= 48, h >= 42, frame.luma.count == w * h,
            depth == nil || depth?.count == w * h
        else {
            reset()
            return best
        }
        var high = 0.0
        var bestAngle = 0.0
        let radius = previousAngle == nil ? 32.0 : Double(52 + lost * 6)
        // Search each plane separately so a line on the wall crossing the wand
        // cannot merge its endpoint into the foreground silhouette.
        for pass in 0..<(depth == nil ? 1 : 2) {
            findCenters(frame, pass == 0 ? depth : nil)
            for y in 8..<(h - 22) {
                if let last, abs(Double(y) - last.y) > radius { continue }
                for x in 12..<(w - 12) {
                    let i = y * w + x
                    if rows[i] == 0 || near(i - w) != nil { continue }
                    let p = CGPoint(x: Double(x), y: Double(y))
                    let distance =
                        last.map { p.distance(to: $0) }
                        ?? (0.08 * hypot(Double(x - w / 2), Double(y - h / 2)))
                    if last != nil && distance > radius { continue }
                    for dx in max(-17, 12 - x)...min(17, w - 13 - x) where rows[i + 10 * w + dx] != 0 {
                        let slope = Double(dx) / 10
                        let angle = atan(slope)
                        let turn = abs(angle - (previousAngle ?? angle))
                        if turn > 0.8 { continue }
                        guard let hit = score(frame, depth, x, y, slope) else { continue }
                        var rank = hit.strength / (1 + pow(distance / 26, 2) + turn * 1.7)
                        if pass == 0 && hit.range != nil { rank *= 1.5 }
                        if let previous = lastDepth, let z = hit.range, abs(previous - z) > 0.25 {
                            rank *= 0.3
                        }
                        if rank > high {
                            high = rank
                            best.tip = p
                            best.meters = hit.range
                            bestAngle = angle
                        }
                    }
                }
            }
        }
        if let p = best.tip {
            last = p
            previousAngle = bestAngle
            lastDepth = best.meters
            lost = 0
        } else {
            lost += 1
            if lost >= 7 { reset() }
        }
        return best
    }
}

extension CGPoint {
    func distance(to b: CGPoint) -> Double { hypot(x - b.x, y - b.y) }
}

struct SignalWindow {
    private var history: [Reading] = []
    var coverage: Int { percent { $0.tip != nil } }
    var support: Int { percent { $0.meters != nil } }
    var depthPresent: Bool { history.contains(where: { $0.depthPresent }) }
    private func percent(_ predicate: (Reading) -> Bool) -> Int {
        100 * history.filter(predicate).count / max(history.count, 1)
    }
    mutating func push(_ reading: Reading) {
        history.append(reading)
        if history.count > 60 { history.removeFirst() }
    }
}
