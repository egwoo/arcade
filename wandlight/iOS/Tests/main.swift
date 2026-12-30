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
