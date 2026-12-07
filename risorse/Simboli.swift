// Il simbolo e l'icona di Gabbiere, nella famiglia di Guardiano, Astrolabio, Ottante, Isolario e
// Ampolletta: quadrato arrotondato chiaro con sfumatura e un cerchio verde con il simbolo bianco.
// Simbolo scelto da Gian Luca il 7/12/2026 (proposta H): la vedetta che spunta dalla coffa,
// in cima all'albero, con la mano a visiera. Le altre proposte sono in prove/.
import AppKit

/// Il verde di Gabbiere (scelto da Gian Luca il 7/12/2026): il verde del fanale di dritta, «via libera».
let verde = NSColor(srgbRed: 0x2B / 255, green: 0x8A / 255, blue: 0x3E / 255, alpha: 1)

func linea(_ a: NSPoint, _ b: NSPoint, _ t: CGFloat) {
    let l = NSBezierPath(); l.move(to: a); l.line(to: b)
    l.lineWidth = t; l.lineCapStyle = .round; l.stroke()
}

/// La coffa: il cesto della vedetta, più largo in alto. c = centro del bordo superiore.
func cesto(_ c: NSPoint, largo w: CGFloat, alto h: CGFloat) {
    let p = NSBezierPath()
    p.move(to: NSPoint(x: c.x - w / 2, y: c.y))
    p.line(to: NSPoint(x: c.x + w / 2, y: c.y))
    p.line(to: NSPoint(x: c.x + w * 0.36, y: c.y - h))
    p.line(to: NSPoint(x: c.x - w * 0.36, y: c.y - h))
    p.close(); p.fill()
}

/// La vedetta nella coffa, in un quadrato di lato u. Origine in basso a sinistra.
func disegnaSimbolo(lato u: CGFloat, colore: NSColor) {
    colore.setFill(); colore.setStroke()
    let t = max(1.3, u * 0.075)
    let cx = u / 2
    linea(NSPoint(x: cx, y: u * 0.04), NSPoint(x: cx, y: u * 0.5), t * 1.2)
    cesto(NSPoint(x: cx, y: u * 0.62), largo: u * 0.66, alto: u * 0.26)
    let r = u * 0.15
    NSBezierPath(ovalIn: NSRect(x: cx - r, y: u * 0.66, width: 2 * r, height: 2 * r)).fill()
    // la mano sopra gli occhi, a visiera
    NSBezierPath(roundedRect: NSRect(x: cx - r * 0.2, y: u * 0.66 + r * 1.3, width: r * 2.3, height: t * 0.9), xRadius: t * 0.45, yRadius: t * 0.45).fill()
}

func bitmapSimbolo(pixel lato: Int, colore: NSColor) -> NSBitmapImageRep {
    let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: lato, pixelsHigh: lato, bitsPerSample: 8, samplesPerPixel: 4,
                               hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
    disegnaSimbolo(lato: CGFloat(lato), colore: colore)
    NSGraphicsContext.restoreGraphicsState()
    return rep
}

/// L'icona, come quelle degli altri tool.
func disegnaIcona(lato: Int) -> NSBitmapImageRep {
    let s = CGFloat(lato)
    let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: lato, pixelsHigh: lato, bitsPerSample: 8, samplesPerPixel: 4,
                               hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
    let m = s * 0.1
    let forma = NSBezierPath(roundedRect: NSRect(x: m, y: m, width: s - 2 * m, height: s - 2 * m), xRadius: s * 0.18, yRadius: s * 0.18)
    NSGradient(starting: verde.blended(withFraction: 0.95, of: .white)!,
               ending: verde.blended(withFraction: 0.82, of: .white)!)?.draw(in: forma, angle: -90)
    NSColor(calibratedWhite: 0, alpha: 0.08).setStroke()
    forma.lineWidth = max(1, s * 0.006); forma.stroke()
    let r = s * 0.24
    verde.setFill()
    NSBezierPath(ovalIn: NSRect(x: s / 2 - r, y: s / 2 - r, width: 2 * r, height: 2 * r)).fill()
    let q = s * 0.34
    let simbolo = bitmapSimbolo(pixel: max(8, Int(q)), colore: .white)
    NSImage(cgImage: simbolo.cgImage!, size: .zero).draw(in: NSRect(x: s / 2 - q / 2, y: s / 2 - q / 2, width: q, height: q))
    NSGraphicsContext.restoreGraphicsState()
    return rep
}
