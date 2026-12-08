// Cut a person out of a photo with Vision person segmentation (macOS 12+): everything but the person becomes transparent.
// Usage: swift scripts/photos/cutout.swift <in.jpg|png> <out.png> <preview.jpg>
import CoreImage
import Foundation
import Vision

let args = CommandLine.arguments
let input = URL(fileURLWithPath: args[1])
let output = URL(fileURLWithPath: args[2])
let preview = URL(fileURLWithPath: args[3])

guard let photo = CIImage(contentsOf: input, options: [.applyOrientationProperty: true]) else {
  fatalError("cannot read \(input.path)")
}
let request = VNGeneratePersonSegmentationRequest()
request.qualityLevel = .accurate
request.outputPixelFormat = kCVPixelFormatType_OneComponent8
try VNImageRequestHandler(ciImage: photo, options: [:]).perform([request])
guard let maskBuffer = request.results?.first?.pixelBuffer else { fatalError("no person found") }

var mask = CIImage(cvPixelBuffer: maskBuffer)
mask = mask.transformed(by: CGAffineTransform(
  scaleX: photo.extent.width / mask.extent.width,
  y: photo.extent.height / mask.extent.height))

let cut = photo.applyingFilter("CIBlendWithMask", parameters: [
  kCIInputBackgroundImageKey: CIImage.empty(),
  kCIInputMaskImageKey: mask,
]).cropped(to: photo.extent)

let ctx = CIContext()
let srgb = CGColorSpace(name: CGColorSpace.sRGB)!
try ctx.writePNGRepresentation(of: cut, to: output, format: .RGBA8, colorSpace: srgb)

// A preview over the site's red, so the edges are easy to judge.
let red = CIImage(color: CIColor(red: 0.894, green: 0.086, blue: 0.125)).cropped(to: photo.extent)
try ctx.writeJPEGRepresentation(of: cut.composited(over: red), to: preview, colorSpace: srgb)
print("ok \(Int(photo.extent.width))x\(Int(photo.extent.height))")
