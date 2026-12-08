// Fade the right edge of a cut-out to transparent, for a subject the photo's frame cuts off.
// Usage: swift scripts/photos/fade-right.swift <in.png> <out.png> <fade width in px>
import CoreImage
import Foundation

let a = CommandLine.arguments
let input = URL(fileURLWithPath: a[1])
let output = URL(fileURLWithPath: a[2])
let fade = Double(a[3])!

guard let image = CIImage(contentsOf: input) else { fatalError("cannot read \(input.path)") }
let w = image.extent.width
// White (keep) up to w - fade, black (drop) at the right edge.
let ramp = CIFilter(name: "CISmoothLinearGradient", parameters: [
  "inputPoint0": CIVector(x: w - fade, y: 0),
  "inputPoint1": CIVector(x: w, y: 0),
  "inputColor0": CIColor.white,
  "inputColor1": CIColor.black,
])!.outputImage!.cropped(to: image.extent)

let out = image.applyingFilter("CIBlendWithMask", parameters: [
  kCIInputBackgroundImageKey: CIImage.empty(),
  kCIInputMaskImageKey: ramp,
]).cropped(to: image.extent)

let ctx = CIContext()
try ctx.writePNGRepresentation(of: out, to: output, format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
print("ok faded \(Int(fade))px")
