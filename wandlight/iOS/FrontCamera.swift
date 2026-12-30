import AVFoundation
import CoreGraphics
import Foundation

struct Observation {
    let image: CGImage?
    let time: Double
    let size: CGSize
    let fused: Reading
    let video: Reading
}

struct Processor {
    var combined = WandTracker()
    var video = WandTracker()

    mutating func reset(near p: CGPoint) {
        combined.reset(near: p)
        video.reset(near: p)
    }

    mutating func observe(_ frame: WandFrame, preview: Bool) -> Observation {
        let control = video.measure(frame, useDepth: false)
        let fused = combined.measure(frame)
        let size = CGSize(width: frame.width, height: frame.height)
        var image: CGImage?
        if preview, let provider = CGDataProvider(data: Data(frame.luma) as CFData) {
            image = CGImage(
                width: frame.width, height: frame.height, bitsPerComponent: 8, bitsPerPixel: 8,
                bytesPerRow: frame.width, space: CGColorSpaceCreateDeviceGray(),
                bitmapInfo: CGBitmapInfo(rawValue: CGImageAlphaInfo.none.rawValue),
                provider: provider, decode: nil, shouldInterpolate: true, intent: .defaultIntent)
        }
        return Observation(image: image, time: frame.time, size: size, fused: fused, video: control)
    }
}

// All session configuration, sample delivery and tracking run on the same serial queue.
// A session owns its synchronizer. A dropped depth map is never reused for another frame.
final class FrontCamera: NSObject, AVCaptureDataOutputSynchronizerDelegate,
    AVCaptureVideoDataOutputSampleBufferDelegate
{
    private let queue = DispatchQueue(label: "dev.egwoo.wandlight.camera", qos: .userInitiated)
    private let session = AVCaptureSession()
    private let video = AVCaptureVideoDataOutput()
    private let depth = AVCaptureDepthDataOutput()
    private var synchronizer: AVCaptureDataOutputSynchronizer?
    private var processor = Processor()
    private var preview = true
    private var stopped = false
    private let emit: (Observation) -> Void
    private let report: (String) -> Void

    init(emit: @escaping (Observation) -> Void, report: @escaping (String) -> Void) {
        self.emit = emit
        self.report = report
    }

    func start(withDepth: Bool) {
        queue.async { [self] in
            guard !stopped else { return }
            do {
                try configure(withDepth: withDepth)
                session.startRunning()
                if !session.isRunning { report("Camera unavailable. Close any other camera app and retry.") }
            } catch {
                report(error.localizedDescription)
            }
        }
    }

    func stop() {
        queue.async { [self] in
            stopped = true
            if session.isRunning { session.stopRunning() }
            synchronizer = nil
        }
    }

    func showPreview(_ visible: Bool) { queue.async { self.preview = visible } }
    func select(_ point: CGPoint) { queue.async { self.processor.reset(near: point) } }

    private func configure(withDepth: Bool) throws {
        let problem = NSError(
            domain: "Wandlight", code: 1,
            userInfo: [
                NSLocalizedDescriptionKey:
                    withDepth
                    ? "TrueDepth is unavailable here. Try Video only or use the simulated wand."
                    : "Front camera unavailable. Try the simulated wand."
            ])
        let type: AVCaptureDevice.DeviceType = withDepth ? .builtInTrueDepthCamera : .builtInWideAngleCamera
        guard let device = AVCaptureDevice.default(type, for: .video, position: .front) else { throw problem }
        let input = try AVCaptureDeviceInput(device: device)
        session.beginConfiguration()
        defer { session.commitConfiguration() }
        guard session.canAddInput(input) else { throw problem }
        session.addInput(input)
        if withDepth {
            session.sessionPreset = .inputPriority
            let formats = device.formats.filter { format in
                let size = CMVideoFormatDescriptionGetDimensions(format.formatDescription)
                return size.width >= 640 && size.width <= 1920 && !format.supportedDepthDataFormats.isEmpty
                    && format.videoSupportedFrameRateRanges.contains { $0.maxFrameRate >= 24 }
            }
            func quality(_ format: AVCaptureDevice.Format) -> Int {
                let size = CMVideoFormatDescriptionGetDimensions(format.formatDescription)
                let cropped = size.width * 3 == size.height * 4 ? 0 : 2000
                return cropped + abs(1280 - Int(size.width))
            }
            guard let format = formats.min(by: { quality($0) < quality($1) }),
                let range = format.supportedDepthDataFormats.filter({ f in
                    let t = CMFormatDescriptionGetMediaSubType(f.formatDescription)
                    return t == kCVPixelFormatType_DepthFloat16 || t == kCVPixelFormatType_DepthFloat32
                }).max(by: {
                    CMVideoFormatDescriptionGetDimensions($0.formatDescription).width
                        < CMVideoFormatDescriptionGetDimensions($1.formatDescription).width
                })
            else { throw problem }
            try device.lockForConfiguration()
            device.activeFormat = format
            device.activeDepthDataFormat = range
            device.unlockForConfiguration()
        } else if session.canSetSessionPreset(.vga640x480) {
            session.sessionPreset = .vga640x480
        }
        guard session.canAddOutput(video) else { throw problem }
        session.addOutput(video)
        let types = video.availableVideoPixelFormatTypes
        guard
            let pixelType = [
                kCVPixelFormatType_420YpCbCr8BiPlanarFullRange,
                kCVPixelFormatType_420YpCbCr8BiPlanarVideoRange,
            ].first(where: types.contains)
        else { throw problem }
        video.videoSettings = [kCVPixelBufferPixelFormatTypeKey as String: pixelType]
        video.alwaysDiscardsLateVideoFrames = true
        if withDepth {
            guard session.canAddOutput(depth) else { throw problem }
            session.addOutput(depth)
            depth.isFilteringEnabled = false
            depth.alwaysDiscardsLateDepthData = true
        }
        func orient(_ connection: AVCaptureConnection?) throws {
            guard let connection, connection.isVideoOrientationSupported,
                connection.isVideoMirroringSupported
            else { throw problem }
            connection.videoOrientation = .portrait
            connection.automaticallyAdjustsVideoMirroring = false
            connection.isVideoMirrored = true
        }
        try orient(video.connection(with: .video))
        if withDepth {
            try orient(depth.connection(with: .depthData))
            let group = AVCaptureDataOutputSynchronizer(dataOutputs: [video, depth])
            group.setDelegate(self, queue: queue)
            synchronizer = group
        } else {
            video.setSampleBufferDelegate(self, queue: queue)
        }
    }

    func dataOutputSynchronizer(
        _ synchronizer: AVCaptureDataOutputSynchronizer,
        didOutput collection: AVCaptureSynchronizedDataCollection
    ) {
        guard let sample = collection.synchronizedData(for: video) as? AVCaptureSynchronizedSampleBufferData,
            !sample.sampleBufferWasDropped
        else { return }
        var map: CVPixelBuffer?
        if let z = collection.synchronizedData(for: depth) as? AVCaptureSynchronizedDepthData,
            !z.depthDataWasDropped
        {
            map = z.depthData.converting(toDepthDataType: kCVPixelFormatType_DepthFloat32).depthDataMap
        }
        process(sample.sampleBuffer, map)
    }

    func captureOutput(
        _ output: AVCaptureOutput, didOutput sampleBuffer: CMSampleBuffer,
        from connection: AVCaptureConnection
    ) {
        process(sampleBuffer, nil)
    }

    private func process(_ sample: CMSampleBuffer, _ map: CVPixelBuffer?) {
        guard !stopped, let buffer = CMSampleBufferGetImageBuffer(sample),
            CVPixelBufferGetPlaneCount(buffer) >= 1,
            CVPixelBufferLockBaseAddress(buffer, .readOnly) == kCVReturnSuccess
        else { return }
        defer { CVPixelBufferUnlockBaseAddress(buffer, .readOnly) }
        guard let base = CVPixelBufferGetBaseAddressOfPlane(buffer, 0) else { return }
        let sourceWidth = CVPixelBufferGetWidthOfPlane(buffer, 0)
        let sourceHeight = CVPixelBufferGetHeightOfPlane(buffer, 0)
        let stride = CVPixelBufferGetBytesPerRowOfPlane(buffer, 0)
        let w = 320
        let h = (sourceHeight * w + sourceWidth / 2) / sourceWidth
        var frame = WandFrame(
            width: w, height: h, time: CMSampleBufferGetPresentationTimeStamp(sample).seconds)
        let luminance = base.assumingMemoryBound(to: UInt8.self)
        for y in 0..<h {
            let offset = ((2 * y + 1) * sourceHeight / (2 * h)) * stride
            for x in 0..<w { frame.luma[y * w + x] = luminance[offset + (2 * x + 1) * sourceWidth / (2 * w)] }
        }
        if let map { frame.meters = alignedDepth(map, width: w, height: h) }
        emit(processor.observe(frame, preview: preview))
    }

    private func alignedDepth(_ map: CVPixelBuffer, width: Int, height: Int) -> [Float]? {
        let w = CVPixelBufferGetWidth(map)
        let h = CVPixelBufferGetHeight(map)
        // The two camera outputs share orientation, mirroring, field of view and timestamp.
        // Reject mismatched aspect ratios instead of stretching a crop over the image.
        guard abs(Double(w) / Double(h) - Double(width) / Double(height)) < 0.01,
            CVPixelBufferLockBaseAddress(map, .readOnly) == kCVReturnSuccess
        else { return nil }
        defer { CVPixelBufferUnlockBaseAddress(map, .readOnly) }
        guard let base = CVPixelBufferGetBaseAddress(map) else { return nil }
        let z = base.assumingMemoryBound(to: Float.self)
        let stride = CVPixelBufferGetBytesPerRow(map) / MemoryLayout<Float>.stride
        var distances = [Float](repeating: .nan, count: width * height)
        for y in 0..<height {
            let offset = ((2 * y + 1) * h / (2 * height)) * stride
            for x in 0..<width {
                distances[y * width + x] = z[offset + (2 * x + 1) * w / (2 * width)]
            }
        }
        return distances
    }
}
