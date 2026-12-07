// Seconda tornata: in alto i simboli E-H in verde; in mezzo il simbolo A nei quattro colori
// da provare; in basso la famiglia. Uso: FoglioProposte2 uscita.png icona1.png … icona5.png
import AppKit

let args = CommandLine.arguments
let larghezza = 1400, altezza = 1120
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
for (i, p) in [Proposta.nave, .fumetto, .binocolo, .vedetta].enumerated() {
    let x = passo * CGFloat(i) + passo / 2
    NSImage(cgImage: disegnaIcona(p, lato: 220).cgImage!, size: .zero).draw(in: NSRect(x: x - 110, y: 870, width: 220, height: 220))
    NSImage(cgImage: disegnaIcona(p, lato: 64).cgImage!, size: .zero).draw(in: NSRect(x: x + 70, y: 830, width: 48, height: 48))
    scrivi(p.rawValue, x, 832)
}
for (i, (nome, colore)) in coloriProva.enumerated() {
    let x = passo * CGFloat(i) + passo / 2
    NSImage(cgImage: disegnaIcona(.coffa, lato: 220, colore: colore).cgImage!, size: .zero).draw(in: NSRect(x: x - 110, y: 520, width: 220, height: 220))
    scrivi(nome, x, 482)
}
let famiglia = Array(args.dropFirst(2))
let passo2 = CGFloat(larghezza) / CGFloat(max(famiglia.count, 1))
for (i, f) in famiglia.enumerated() {
    guard let img = NSImage(contentsOfFile: f) else { continue }
    let x = passo2 * CGFloat(i) + passo2 / 2
    img.draw(in: NSRect(x: x - 100, y: 60, width: 200, height: 200))
}
scrivi("Guardiano · Astrolabio · Ottante · Isolario · Ampolletta", CGFloat(larghezza) / 2, 300)
NSGraphicsContext.restoreGraphicsState()
FileManager.default.createFile(atPath: args[1], contents: rep.representation(using: .png, properties: [:]))
print("scritto \(args[1])")
