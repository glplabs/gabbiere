// La vedetta (H, scelta da Gian Luca il 7/12) negli otto colori da provare, e sotto la famiglia.
import AppKit

let args = CommandLine.arguments
let larghezza = 1400, altezza = 1180
let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: larghezza, pixelsHigh: altezza, bitsPerSample: 8, samplesPerPixel: 4,
                           hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
NSGraphicsContext.saveGraphicsState()
NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
NSColor.white.setFill(); NSRect(x: 0, y: 0, width: larghezza, height: altezza).fill()
let attr: [NSAttributedString.Key: Any] = [.font: NSFont.systemFont(ofSize: 24, weight: .semibold), .foregroundColor: NSColor.darkGray]
func scrivi(_ t: String, _ x: CGFloat, _ y: CGFloat) {
    let s = NSAttributedString(string: t, attributes: attr); s.draw(at: NSPoint(x: x - s.size().width / 2, y: y))
}
let passo = CGFloat(larghezza) / 4
for (i, (nome, colore)) in coloriProva.enumerated() {
    let x = passo * CGFloat(i % 4) + passo / 2
    let y: CGFloat = i < 4 ? 920 : 560
    NSImage(cgImage: disegnaIcona(.vedetta, lato: 220, colore: colore).cgImage!, size: .zero).draw(in: NSRect(x: x - 110, y: y, width: 220, height: 220))
    scrivi("\(i + 1) · \(nome)", x, y - 44)
}
let famiglia = Array(args.dropFirst(2))
let passo2 = CGFloat(larghezza) / CGFloat(max(famiglia.count, 1))
for (i, f) in famiglia.enumerated() {
    guard let img = NSImage(contentsOfFile: f) else { continue }
    let x = passo2 * CGFloat(i) + passo2 / 2
    img.draw(in: NSRect(x: x - 90, y: 50, width: 180, height: 180))
}
scrivi("Guardiano · Astrolabio · Ottante · Isolario · Ampolletta", CGFloat(larghezza) / 2, 260)
NSGraphicsContext.restoreGraphicsState()
FileManager.default.createFile(atPath: args[1], contents: rep.representation(using: .png, properties: [:]))
print("scritto \(args[1])")
