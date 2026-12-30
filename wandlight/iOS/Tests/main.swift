import CoreGraphics
import Foundation

var failures = 0
func check(_ condition: Bool, _ message: String) {
    if !condition {
        failures += 1
        print("FAILED", message)
    }
}

for spell in Spell.allCases {
    let original = GestureMatch.sample(spell.shape)
    check(GestureMatch.spell(original) == spell, spell.name + " guide")
    check(GestureMatch.spell(original.reversed()) == spell, spell.name + " reverse")
    var tracker = WandTracker()
    var stroke = AirStroke()
    var results = [Spell?]()
    var hits = 0
    var confirmed = 0
    for step in 0..<SampleWand.steps {
        let frame = SampleWand.frame(spell, step: step)
        let reading = tracker.measure(frame)
        if let p = reading.tip, p.distance(to: SampleWand.point(spell, step: step)) < 4 {
            hits += 1
        } else {
            print(spell.name, step, "expected", SampleWand.point(spell, step: step), "got", reading)
        }
        if reading.meters != nil { confirmed += 1 }
        if let path = stroke.advance(reading.tip, time: frame.time) {
            results.append(GestureMatch.spell(path))
        }
    }
    print(spell.name, "hits", hits, "confirmed", confirmed, "casts", results)
    check(hits >= 60 && confirmed >= 60, spell.name + " tip")
    check(results.count == 1 && results[0] == spell, spell.name + " recognition")
}
// Reproduce the effects of sparse measurements, jitter and dropped maps.
// A fixed seed makes regressions repeatable on the Mac and the hosted runner.
var seed: UInt32 = 117
enum Scene: String, CaseIterable { case crossing, plain, intermittent, videoOnly }
for scene in Scene.allCases {
    var hits = 0
    var casts = 0
    for spell in Spell.allCases {
        var tracker = WandTracker()
        var stroke = AirStroke()
        var results = [Spell?]()
        for step in 0..<SampleWand.steps {
            var frame = SampleWand.frame(spell, step: step, backgroundStripe: scene == .crossing)
            if scene == .videoOnly || (scene == .intermittent && step % 3 == 0) {
                frame.meters = nil
            } else if var z = frame.meters {
                for i in z.indices {
                    seed = seed &* 1_664_525 &+ 1_013_904_223
                    if seed >> 24 < 42 {
                        z[i] = .nan
                    } else {
                        z[i] += Float((i * 17 + step) % 23 - 11) * 0.001
                    }
                }
                frame.meters = z
            }
            let reading = tracker.measure(frame)
            if let p = reading.tip, p.distance(to: SampleWand.point(spell, step: step)) < 4 { hits += 1 }
            if frame.meters == nil {
                check(!reading.depthPresent && reading.meters == nil, "no stale range after drop")
            }
            if let path = stroke.advance(reading.tip, time: frame.time) {
                results.append(GestureMatch.spell(path))
            }
        }
        if results.count == 1 && results[0] == spell {
            casts += 1
        } else {
            check(false, scene.rawValue + " " + spell.name)
        }
    }
    print(scene.rawValue, "accurate positions", hits, "casts", casts)
    check(hits >= 375, scene.rawValue + " position stability")
}
var window = SignalWindow()
let solid = Reading(tip: .zero, meters: 0.48, depthPresent: true)
let outline = Reading(tip: .zero, meters: nil, depthPresent: false)
for _ in 0..<30 {
    window.push(solid)
    window.push(outline)
}
check(window.coverage == 100 && window.support == 50 && window.depthPresent, "coverage versus depth support")
for _ in 0..<60 { window.push(outline) }
check(window.coverage == 100 && window.support == 0 && !window.depthPresent, "expire stale depth status")
let faint = SampleWand.frame(.lumos, step: 1, contrast: 5, backgroundStripe: false)
var tracker = WandTracker()
check(tracker.measure(faint, useDepth: false).tip == nil, "low contrast invisible without depth")
check(tracker.measure(faint).meters == 0.48, "depth recovers low contrast tip")
var noRange = SampleWand.frame(.lumos, step: 1, distance: nil, backgroundStripe: false)
let missing = tracker.measure(noRange)
check(missing.tip != nil && missing.meters == nil, "no invented range for holes")
noRange.meters = nil
let dropped = tracker.measure(noRange)
check(!dropped.depthPresent && dropped.tip != nil && dropped.meters == nil, "video on dropped depth")
let far = SampleWand.frame(.lumos, step: 1, distance: 1.4, backgroundStripe: false)
check(tracker.measure(far).meters == nil, "flat wall reports no depth support")
var stroke = AirStroke()
for i in 0..<16 { _ = stroke.advance(CGPoint(x: 12, y: 12), time: Double(i) / 30) }
_ = stroke.advance(CGPoint(x: 80, y: 80), time: 0.6)
check(stroke.advance(nil, time: 0.95) == nil && stroke.phase == .seeking, "lost tip cancels motion")
check(GestureMatch.spell([.zero, CGPoint(x: 50, y: 50), CGPoint(x: 90, y: 90)]) == nil, "straight line")
if failures > 0 { exit(1) }
print("All simulated tracking tests passed")
