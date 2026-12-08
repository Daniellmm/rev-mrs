// Crops the fully transparent rows above a cut-out, keeping a small margin.
// Usage: swift scripts/photos/crop-top.swift <in.png> <out.png> [marginFraction=0.02]
import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

let args = CommandLine.arguments
let input = URL(fileURLWithPath: args[1]) as CFURL
let output = URL(fileURLWithPath: args[2]) as CFURL
let margin = args.count > 3 ? Double(args[3])! : 0.02

guard let source = CGImageSourceCreateWithURL(input, nil),
      let image = CGImageSourceCreateImageAtIndex(source, 0, nil) else { fatalError("cannot read input") }
let width = image.width, height = image.height
var pixels = [UInt8](repeating: 0, count: width * height * 4)
let ctx = CGContext(data: &pixels, width: width, height: height, bitsPerComponent: 8, bytesPerRow: width * 4,
                    space: CGColorSpace(name: CGColorSpace.sRGB)!,
                    bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
ctx.draw(image, in: CGRect(x: 0, y: 0, width: width, height: height))

// Bitmap rows run top to bottom in memory for this context.
var top = 0
search: for y in 0..<height {
  for x in 0..<width where pixels[(y * width + x) * 4 + 3] > 25 {
    top = y
    break search
  }
}
let cropTop = max(0, top - Int(Double(height) * margin))
guard let cropped = image.cropping(to: CGRect(x: 0, y: cropTop, width: width, height: height - cropTop)) else { fatalError("crop failed") }
let dest = CGImageDestinationCreateWithURL(output, UTType.png.identifier as CFString, 1, nil)!
CGImageDestinationAddImage(dest, cropped, nil)
guard CGImageDestinationFinalize(dest) else { fatalError("write failed") }
print("subject top \(top), cropped from \(cropTop): \(width)x\(height - cropTop)")
