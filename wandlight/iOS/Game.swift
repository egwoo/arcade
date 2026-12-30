import AVFoundation
import SwiftUI

@MainActor
final class Game: ObservableObject {
    @Published var selected = Spell.lumos
    @Published var earned = Set<Spell>()
    @Published var setup = false
    @Published var mode = Mode.off
    @Published var status: String?
    @Published var preview: CGImage?
    @Published var size = CGSize(width: 320, height: 424)
    @Published var sample = Reading(depthPresent: false)
    @Published var baseline = Reading(depthPresent: false)
    @Published var signal = SignalWindow()
    @Published var control = SignalWindow()
    @Published var stroke = AirStroke()
    @Published var touch: [CGPoint] = []
    @Published var cast: Date?
    @Published var failed: Date?
    @Published var useDepth = true
    @Published var lastFrame = Date.distantPast
    private var camera: FrontCamera?
    private var generation = UUID()
    private var replay: Task<Void, Never>?

    enum Mode { case off, video, depth, demo }

    var hasCamera: Bool { mode == .depth || mode == .video }
    var source: String {
        if mode == .demo { return "Simulation" }
        if mode == .off { return "Set up wand" }
        if !useDepth || mode == .video { return "Video only" }
        return signal.depthPresent ? "TrueDepth" : "Waiting for depth"
    }

    func clearTracking() {
        sample = Reading(depthPresent: false)
        baseline = sample
        signal = SignalWindow()
        control = SignalWindow()
        stroke = AirStroke()
        lastFrame = .distantPast
    }

    func stop() {
        generation = UUID()
        camera?.stop()
        camera = nil
        replay?.cancel()
        replay = nil
        mode = .off
        status = nil
        preview = nil
        clearTracking()
    }

    func setPreview(_ visible: Bool) {
        camera?.showPreview(visible)
        stroke = AirStroke()
        if !visible { preview = nil }
    }

    func start(depth: Bool) {
        stop()
        useDepth = depth
        let token = generation
        status = "Starting front camera…"
        Task {
            let allowed = await AVCaptureDevice.requestAccess(for: .video)
            guard generation == token else { return }
            guard allowed else {
                status =
                    "Allow camera access in Settings → Privacy & Security → Camera, or try the simulation."
                return
            }
            mode = depth ? .depth : .video
            let capture = FrontCamera(
                emit: { [weak self] obs in
                    DispatchQueue.main.async { [weak self] in
                        guard let self, self.generation == token else { return }
                        self.receive(obs)
                    }
                },
                report: { [weak self] error in
                    DispatchQueue.main.async { [weak self] in
                        guard let self, self.generation == token else { return }
                        self.stop()
                        self.status = error
                    }
                })
            camera = capture
            capture.start(withDepth: depth)
        }
    }

    func seed(_ p: CGPoint) {
        camera?.select(p)
        clearTracking()
    }

    func receive(_ obs: Observation) {
        lastFrame = Date()
        status = nil
        if setup { preview = obs.image }
        size = obs.size
        sample = obs.fused
        baseline = obs.video
        signal.push(sample)
        control.push(baseline)
        guard !setup, touch.isEmpty, Date().timeIntervalSince(cast ?? .distantPast) > 1.7 else {
            stroke = AirStroke()
            return
        }
        if let path = stroke.advance(useDepth ? sample.tip : baseline.tip, time: obs.time) {
            finish(path)
        }
    }

    func choose(_ spell: Spell) {
        if mode == .demo { stop() }
        selected = spell
        stroke = AirStroke()
        touch = []
        cast = nil
        failed = nil
    }

    func finish(_ path: [CGPoint]) {
        stroke = AirStroke()
        touch = []
        guard let result = GestureMatch.spell(path) else {
            cast = nil
            failed = Date()
            return
        }
        selected = result
        earned.insert(result)
        cast = Date()
        failed = nil
        #if targetEnvironment(simulator)
            if mode == .demo, ProcessInfo.processInfo.arguments.contains("-replay"),
                let dir = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask).first
            {
                let message = "\(result.name) \(signal.support)"
                try? message.write(
                    to: dir.appendingPathComponent("simulation.txt"), atomically: true, encoding: .utf8)
            }
        #endif
    }

    func playSample() {
        stop()
        setup = false
        cast = nil
        failed = nil
        mode = .demo
        useDepth = true
        let spell = selected
        replay = Task {
            var processor = Processor()
            try? await Task.sleep(nanoseconds: 450_000_000)
            for step in 0..<SampleWand.steps {
                if Task.isCancelled { return }
                let frame = SampleWand.frame(spell, step: step)
                receive(processor.observe(frame, preview: false))
                try? await Task.sleep(nanoseconds: 33_333_333)
            }
            try? await Task.sleep(nanoseconds: 2_000_000_000)
            if !Task.isCancelled { stop() }
        }
    }

    func guidance(at now: Date) -> String {
        if now.timeIntervalSince(cast ?? .distantPast) < 1.8 {
            return earned.count == 6 ? "All six spells mastered!" : selected.shortName + " cast!"
        }
        if now.timeIntervalSince(failed ?? .distantPast) < 1.4 { return "Try a larger, clearer motion" }
        if mode == .off { return "Trace the glowing path to cast" }
        if now.timeIntervalSince(lastFrame) > 1.5 {
            return mode == .demo ? "Starting simulation…" : "Check the camera in setup"
        }
        switch stroke.phase {
        case .seeking: return "Hold the wand tip up in view"
        case .waiting: return "Hold still to begin"
        case .ready: return "Ready! Draw a spell"
        case .drawing: return "Pause at the end to cast"
        }
    }
}
