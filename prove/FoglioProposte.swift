// Il foglio con le proposte: A-D in grande, in piccolo (come nell'elenco dei plugin),
// e sotto la famiglia: Guardiano, Astrolabio, Ottante, Isolario, Ampolletta.
// Uso: FoglioProposte uscita.png icona1.png … icona5.png
import AppKit

let args = CommandLine.arguments
let larghezza = 1400, altezza = 760
let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: larghezza, pixelsHigh: altezza, bitsPerSample: 8, samplesPerPixel: 4,
                           hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
NSGraphicsContext.saveGraphicsState()
NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
NSColor.white.setFill(); NSRect(x: 0, y: 0, width: larghezza, height: altezza).fill()
let passo = CGFloat(larghezza) / 4
for (i, p) in Proposta.allCases.enumerated() {
    let x = passo * CGFloat(i) + passo / 2
    let grande = disegnaIcona(p, lato: 240)
    NSImage(cgImage: grande.cgImage!, size: .zero).draw(in: NSRect(x: x - 120, y: 480, width: 240, height: 240))
    let piccola = disegnaIcona(p, lato: 64)
    NSImage(cgImage: piccola.cgImage!, size: .zero).draw(in: NSRect(x: x - 32, y: 330, width: 64, height: 64))
    let attr: [NSAttributedString.Key: Any] = [.font: NSFont.systemFont(ofSize: 26, weight: .semibold), .foregroundColor: NSColor.darkGray]
    let s = NSAttributedString(string: p.rawValue, attributes: attr)
    s.draw(at: NSPoint(x: x - s.size().width / 2, y: 420))
}
let famiglia = Array(args.dropFirst(2))
let passo2 = CGFloat(larghezza) / CGFloat(max(famiglia.count, 1))
for (i, f) in famiglia.enumerated() {
    guard let img = NSImage(contentsOfFile: f) else { continue }
    let x = passo2 * CGFloat(i) + passo2 / 2
    img.draw(in: NSRect(x: x - 100, y: 40, width: 200, height: 200))
}
NSGraphicsContext.restoreGraphicsState()
FileManager.default.createFile(atPath: args[1], contents: rep.representation(using: .png, properties: [:]))
print("scritto \(args[1])")
