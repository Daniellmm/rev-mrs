// Crop a photo (top-left origin, in pixels) and save it as JPEG or PNG by extension.
// Usage: swift scripts/photos/crop.swift <in> <out> <x> <y> <width> <height>
import CoreImage
import Foundation

let a = CommandLine.arguments
let input = URL(fileURLWithPath: a[1])
let output = URL(fileURLWithPath: a[2])
let (x, y, w, h) = (Double(a[3])!, Double(a[4])!, Double(a[5])!, Double(a[6])!)

guard let photo = CIImage(contentsOf: input, options: [.applyOrientationProperty: true]) else {
  fatalError("cannot read \(input.path)")
}
// CoreImage counts y from the bottom.
let rect = CGRect(x: x, y: photo.extent.height - y - h, width: w, height: h)
let out = photo.cropped(to: rect).transformed(by: CGAffineTransform(translationX: -rect.minX, y: -rect.minY))

let ctx = CIContext()
let srgb = CGColorSpace(name: CGColorSpace.sRGB)!
if output.pathExtension.lowercased() == "png" {
  try ctx.writePNGRepresentation(of: out, to: output, format: .RGBA8, colorSpace: srgb)
} else {
  try ctx.writeJPEGRepresentation(of: out, to: output, colorSpace: srgb,
    options: [kCGImageDestinationLossyCompressionQuality as CIImageRepresentationOption: 0.86])
}
print("ok \(Int(w))x\(Int(h))")
