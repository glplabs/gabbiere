// Proposte di icona per Gabbiere (7/12/2026), nella famiglia di Guardiano, Astrolabio,
// Ottante, Isolario e Ampolletta: quadrato arrotondato chiaro con sfumatura e un cerchio
// colorato con il simbolo bianco. Il gabbiere è il marinaio di vedetta in cima all'albero.
import AppKit

enum Proposta: String, CaseIterable {
    case coffa = "A", cannocchiale = "B", sguardo = "C", albero = "D"
    // seconda tornata (7/12, Gian Luca: «prova qualche alternativa»)
    case nave = "E", fumetto = "F", binocolo = "G", vedetta = "H"
    // terza tornata (7/12, Gian Luca: «proponimi più loghi e poi decidiamo»)
    case occhioCoffa = "I", sartie = "J", letteraG = "K", righe = "L"
    case stella = "M", cannocchialeVedetta = "N", occhioOnde = "O", dueVele = "P"
}

/// I colori da provare (seconda tornata): nessuno vicino ad arancione, petrolio, indaco, magenta, sabbia.
let coloriProva: [(String, NSColor)] = [
    ("Verde", NSColor(srgbRed: 0x2B / 255, green: 0x8A / 255, blue: 0x3E / 255, alpha: 1)),
    ("Blu cobalto", NSColor(srgbRed: 0x1C / 255, green: 0x5F / 255, blue: 0xD1 / 255, alpha: 1)),
    ("Rosso", NSColor(srgbRed: 0xC9 / 255, green: 0x2A / 255, blue: 0x2A / 255, alpha: 1)),
    ("Ardesia", NSColor(srgbRed: 0x3B / 255, green: 0x4A / 255, blue: 0x5C / 255, alpha: 1)),
    ("Rosso corallo", NSColor(srgbRed: 0xE0 / 255, green: 0x55 / 255, blue: 0x4D / 255, alpha: 1)),
    ("Verde oliva", NSColor(srgbRed: 0x5F / 255, green: 0x7A / 255, blue: 0x1E / 255, alpha: 1)),
    ("Azzurro cielo", NSColor(srgbRed: 0x22 / 255, green: 0x8B / 255, blue: 0xE6 / 255, alpha: 1)),
    ("Blu notte", NSColor(srgbRed: 0x1B / 255, green: 0x2A / 255, blue: 0x4E / 255, alpha: 1)),
]

/// Il verde di Gabbiere (proposta): il verde del fanale di dritta, «via libera, si vede tutto».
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
    p.close(); p.lineJoinStyle = .round; p.fill()
}

/// La bandierina a punta in cima all'albero.
func fiamma(_ cima: NSPoint, lunga l: CGFloat, alta h: CGFloat) {
    let f = NSBezierPath()
    f.move(to: cima)
    f.line(to: NSPoint(x: cima.x + l, y: cima.y - h / 2))
    f.line(to: NSPoint(x: cima.x, y: cima.y - h))
    f.close(); f.fill()
}

/// Disegna il simbolo in un quadrato di lato u, con il colore dato. Origine in basso a sinistra.
func disegnaSimbolo(_ p: Proposta, lato u: CGFloat, colore: NSColor) {
    colore.setFill(); colore.setStroke()
    let t = max(1.3, u * 0.075)
    let cx = u / 2
    switch p {
    case .coffa:
        // l'albero con la coffa in alto e la fiamma al vento: la vedetta
        let base = u * 0.04, cima = u * 0.96
        linea(NSPoint(x: cx - u * 0.06, y: base), NSPoint(x: cx - u * 0.06, y: cima), t * 1.25)
        cesto(NSPoint(x: cx - u * 0.06, y: u * 0.66), largo: u * 0.56, alto: u * 0.22)
        fiamma(NSPoint(x: cx - u * 0.06, y: cima), lunga: u * 0.46, alta: u * 0.22)
    case .cannocchiale:
        // il cannocchiale della vedetta, a tre tubi, puntato verso l'alto
        let ctx = NSGraphicsContext.current!.cgContext
        ctx.saveGState()
        ctx.translateBy(x: u / 2, y: u / 2); ctx.rotate(by: .pi / 6)
        let pezzi: [(CGFloat, CGFloat, CGFloat)] = [(-0.5, -0.2, 0.16), (-0.16, 0.14, 0.22), (0.18, 0.5, 0.3)]
        for (da, a, h) in pezzi {
            NSBezierPath(roundedRect: NSRect(x: da * u, y: -h * u / 2, width: (a - da) * u, height: h * u), xRadius: t * 0.6, yRadius: t * 0.6).fill()
        }
        ctx.restoreGState()
    case .sguardo:
        // la coffa che guarda lontano: tre raggi che escono dal cesto
        let x0 = u * 0.26
        linea(NSPoint(x: x0, y: u * 0.04), NSPoint(x: x0, y: u * 0.84), t * 1.2)
        cesto(NSPoint(x: x0, y: u * 0.62), largo: u * 0.42, alto: u * 0.2)
        // lo sguardo che va lontano: tre archi, come le onde di un segnale
        let o = NSPoint(x: x0 + u * 0.1, y: u * 0.68)
        for raggio in [0.2, 0.36, 0.52] as [CGFloat] {
            let arco = NSBezierPath()
            arco.appendArc(withCenter: o, radius: u * raggio, startAngle: -38, endAngle: 38)
            arco.lineWidth = t; arco.lineCapStyle = .round; arco.stroke()
        }
    case .nave:
        // la nave vista di fianco: scafo, albero, vela quadra e la coffa in cima
        let x0 = cx
        let scafo = NSBezierPath()
        scafo.move(to: NSPoint(x: u * 0.04, y: u * 0.24)); scafo.line(to: NSPoint(x: u * 0.96, y: u * 0.24))
        scafo.line(to: NSPoint(x: u * 0.8, y: u * 0.06)); scafo.line(to: NSPoint(x: u * 0.2, y: u * 0.06)); scafo.close(); scafo.fill()
        linea(NSPoint(x: x0, y: u * 0.24), NSPoint(x: x0, y: u * 0.96), t)
        let vela = NSBezierPath()
        vela.move(to: NSPoint(x: x0 - u * 0.3, y: u * 0.66)); vela.line(to: NSPoint(x: x0 + u * 0.3, y: u * 0.66))
        vela.curve(to: NSPoint(x: x0 + u * 0.3, y: u * 0.33), controlPoint1: NSPoint(x: x0 + u * 0.38, y: u * 0.55), controlPoint2: NSPoint(x: x0 + u * 0.38, y: u * 0.44))
        vela.line(to: NSPoint(x: x0 - u * 0.3, y: u * 0.33))
        vela.curve(to: NSPoint(x: x0 - u * 0.3, y: u * 0.66), controlPoint1: NSPoint(x: x0 - u * 0.22, y: u * 0.44), controlPoint2: NSPoint(x: x0 - u * 0.22, y: u * 0.55))
        vela.close(); vela.fill()
        cesto(NSPoint(x: x0, y: u * 0.88), largo: u * 0.26, alto: u * 0.1)
    case .fumetto:
        // un fumetto (la spiegazione) con dentro l'albero e la coffa
        let b = NSBezierPath(roundedRect: NSRect(x: u * 0.06, y: u * 0.26, width: u * 0.88, height: u * 0.66), xRadius: u * 0.2, yRadius: u * 0.2)
        b.lineWidth = t; b.stroke()
        let coda = NSBezierPath()
        coda.move(to: NSPoint(x: u * 0.24, y: u * 0.27)); coda.line(to: NSPoint(x: u * 0.18, y: u * 0.06)); coda.line(to: NSPoint(x: u * 0.44, y: u * 0.27))
        coda.lineWidth = t; coda.lineJoinStyle = .round; coda.stroke()
        linea(NSPoint(x: cx, y: u * 0.38), NSPoint(x: cx, y: u * 0.8), t * 0.9)
        cesto(NSPoint(x: cx, y: u * 0.72), largo: u * 0.34, alto: u * 0.13)
    case .binocolo:
        // il binocolo della vedetta
        let r = u * 0.2
        for x in [u * 0.28, u * 0.72] {
            let lente = NSBezierPath(ovalIn: NSRect(x: x - r, y: u * 0.24 - r * 0.2, width: 2 * r, height: 2 * r))
            lente.lineWidth = t * 1.1; lente.stroke()
            NSBezierPath(roundedRect: NSRect(x: x - r * 0.62, y: u * 0.42, width: r * 1.24, height: u * 0.36), xRadius: t * 0.6, yRadius: t * 0.6).fill()
        }
        NSBezierPath(roundedRect: NSRect(x: u * 0.36, y: u * 0.56, width: u * 0.28, height: u * 0.12), xRadius: t * 0.4, yRadius: t * 0.4).fill()
    case .vedetta:
        // la vedetta nella coffa: la testa che spunta dal cesto, in cima all'albero
        linea(NSPoint(x: cx, y: u * 0.04), NSPoint(x: cx, y: u * 0.5), t * 1.2)
        cesto(NSPoint(x: cx, y: u * 0.62), largo: u * 0.66, alto: u * 0.26)
        let r = u * 0.15
        NSBezierPath(ovalIn: NSRect(x: cx - r, y: u * 0.66, width: 2 * r, height: 2 * r)).fill()
        // la mano sopra gli occhi, a visiera
        NSBezierPath(roundedRect: NSRect(x: cx - r * 0.2, y: u * 0.66 + r * 1.3, width: r * 2.3, height: t * 0.9), xRadius: t * 0.45, yRadius: t * 0.45).fill()
    case .occhioCoffa:
        // la coffa in cima all'albero, e sopra un occhio aperto
        linea(NSPoint(x: cx, y: u * 0.04), NSPoint(x: cx, y: u * 0.5), t * 1.2)
        cesto(NSPoint(x: cx, y: u * 0.52), largo: u * 0.6, alto: u * 0.22)
        let w = u * 0.7, h = u * 0.3, cy = u * 0.76
        let o = NSBezierPath()
        o.move(to: NSPoint(x: cx - w / 2, y: cy))
        o.curve(to: NSPoint(x: cx + w / 2, y: cy), controlPoint1: NSPoint(x: cx - w * 0.2, y: cy + h), controlPoint2: NSPoint(x: cx + w * 0.2, y: cy + h))
        o.curve(to: NSPoint(x: cx - w / 2, y: cy), controlPoint1: NSPoint(x: cx + w * 0.2, y: cy - h), controlPoint2: NSPoint(x: cx - w * 0.2, y: cy - h))
        o.close(); o.lineWidth = t * 0.9; o.lineJoinStyle = .round; o.stroke()
        let r = u * 0.07
        NSBezierPath(ovalIn: NSRect(x: cx - r, y: cy - r, width: 2 * r, height: 2 * r)).fill()
    case .sartie:
        // le sartie: la scala di corde che il gabbiere sale fino alla coffa
        let cima = NSPoint(x: cx, y: u * 0.74)
        let sx = NSPoint(x: u * 0.1, y: u * 0.06), dx = NSPoint(x: u * 0.9, y: u * 0.06)
        linea(sx, cima, t); linea(dx, cima, t); linea(NSPoint(x: cx, y: u * 0.06), NSPoint(x: cx, y: u * 0.98), t)
        for f in [0.25, 0.5, 0.75] as [CGFloat] {
            let y = sx.y + (cima.y - sx.y) * f
            let mezzo = (dx.x - sx.x) / 2 * (1 - f)
            linea(NSPoint(x: cx - mezzo, y: y), NSPoint(x: cx + mezzo, y: y), t * 0.7)
        }
        cesto(NSPoint(x: cx, y: u * 0.86), largo: u * 0.34, alto: u * 0.12)
    case .letteraG:
        // una G, con la fiamma in cima come su un albero
        let r = u * 0.36, c = NSPoint(x: cx, y: u * 0.44)
        let arco = NSBezierPath()
        arco.appendArc(withCenter: c, radius: r, startAngle: 40, endAngle: 360, clockwise: false)
        arco.line(to: NSPoint(x: c.x + r * 0.15, y: c.y))
        arco.lineWidth = t * 1.4; arco.lineCapStyle = .round; arco.lineJoinStyle = .round; arco.stroke()
        let punta = NSPoint(x: c.x + r * cos(40 * .pi / 180), y: c.y + r * sin(40 * .pi / 180))
        linea(punta, NSPoint(x: punta.x, y: u * 0.97), t)
        fiamma(NSPoint(x: punta.x, y: u * 0.97), lunga: -u * 0.3, alta: u * 0.16)
    case .righe:
        // la coffa e accanto le righe della spiegazione, come sotto le azioni dell'AI
        let x0 = u * 0.22
        linea(NSPoint(x: x0, y: u * 0.04), NSPoint(x: x0, y: u * 0.96), t * 1.1)
        cesto(NSPoint(x: x0, y: u * 0.8), largo: u * 0.36, alto: u * 0.15)
        for (y, l) in [(0.62, 0.5), (0.44, 0.42), (0.26, 0.32)] as [(CGFloat, CGFloat)] {
            linea(NSPoint(x: u * 0.48, y: u * y), NSPoint(x: u * (0.48 + l), y: u * y), t)
        }
    case .stella:
        // la vedetta di notte: la coffa e sopra la stella che guida
        linea(NSPoint(x: cx, y: u * 0.04), NSPoint(x: cx, y: u * 0.56), t * 1.2)
        cesto(NSPoint(x: cx, y: u * 0.56), largo: u * 0.6, alto: u * 0.22)
        let c = NSPoint(x: cx, y: u * 0.8), R = u * 0.17, r = u * 0.065
        let st = NSBezierPath()
        for i in 0..<10 {
            let a = (90 + CGFloat(i) * 36) * .pi / 180
            let rr = i % 2 == 0 ? R : r
            let q = NSPoint(x: c.x + rr * cos(a), y: c.y + rr * sin(a))
            if i == 0 { st.move(to: q) } else { st.line(to: q) }
        }
        st.close(); st.fill()
    case .cannocchialeVedetta:
        // la vedetta nella coffa che guarda col cannocchiale
        linea(NSPoint(x: u * 0.4, y: u * 0.04), NSPoint(x: u * 0.4, y: u * 0.46), t * 1.2)
        cesto(NSPoint(x: u * 0.4, y: u * 0.56), largo: u * 0.6, alto: u * 0.24)
        let r = u * 0.13
        NSBezierPath(ovalIn: NSRect(x: u * 0.4 - r, y: u * 0.6, width: 2 * r, height: 2 * r)).fill()
        let ctx = NSGraphicsContext.current!.cgContext
        ctx.saveGState(); ctx.translateBy(x: u * 0.5, y: u * 0.74); ctx.rotate(by: .pi / 9)
        NSBezierPath(roundedRect: NSRect(x: 0, y: -u * 0.05, width: u * 0.24, height: u * 0.1), xRadius: t * 0.4, yRadius: t * 0.4).fill()
        NSBezierPath(roundedRect: NSRect(x: u * 0.22, y: -u * 0.075, width: u * 0.22, height: u * 0.15), xRadius: t * 0.4, yRadius: t * 0.4).fill()
        ctx.restoreGState()
    case .occhioOnde:
        // l'occhio che guarda il mare: un occhio sopra due onde
        let w = u * 0.86, h = u * 0.46, cy = u * 0.64
        let o = NSBezierPath()
        o.move(to: NSPoint(x: cx - w / 2, y: cy))
        o.curve(to: NSPoint(x: cx + w / 2, y: cy), controlPoint1: NSPoint(x: cx - w * 0.2, y: cy + h), controlPoint2: NSPoint(x: cx + w * 0.2, y: cy + h))
        o.curve(to: NSPoint(x: cx - w / 2, y: cy), controlPoint1: NSPoint(x: cx + w * 0.2, y: cy - h), controlPoint2: NSPoint(x: cx - w * 0.2, y: cy - h))
        o.close(); o.lineWidth = t; o.lineJoinStyle = .round; o.stroke()
        let r = u * 0.12
        NSBezierPath(ovalIn: NSRect(x: cx - r, y: cy - r, width: 2 * r, height: 2 * r)).fill()
        for y in [u * 0.2, u * 0.06] {
            let l = NSBezierPath(); l.move(to: NSPoint(x: u * 0.08, y: y))
            l.curve(to: NSPoint(x: cx, y: y), controlPoint1: NSPoint(x: u * 0.2, y: y + u * 0.08), controlPoint2: NSPoint(x: u * 0.38, y: y + u * 0.08))
            l.curve(to: NSPoint(x: u * 0.92, y: y), controlPoint1: NSPoint(x: u * 0.62, y: y - u * 0.08), controlPoint2: NSPoint(x: u * 0.8, y: y - u * 0.08))
            l.lineWidth = t * 0.8; l.lineCapStyle = .round; l.stroke()
        }
    case .dueVele:
        // due vele gonfie e la coffa in cima: la nave che va, e chi guarda avanti
        linea(NSPoint(x: u * 0.42, y: u * 0.04), NSPoint(x: u * 0.42, y: u * 0.98), t)
        let grande = NSBezierPath()
        grande.move(to: NSPoint(x: u * 0.46, y: u * 0.8)); grande.line(to: NSPoint(x: u * 0.46, y: u * 0.12))
        grande.line(to: NSPoint(x: u * 0.94, y: u * 0.12))
        grande.curve(to: NSPoint(x: u * 0.46, y: u * 0.8), controlPoint1: NSPoint(x: u * 0.9, y: u * 0.45), controlPoint2: NSPoint(x: u * 0.7, y: u * 0.7))
        grande.close(); grande.fill()
        let piccola = NSBezierPath()
        piccola.move(to: NSPoint(x: u * 0.38, y: u * 0.66)); piccola.line(to: NSPoint(x: u * 0.38, y: u * 0.12))
        piccola.line(to: NSPoint(x: u * 0.06, y: u * 0.12))
        piccola.curve(to: NSPoint(x: u * 0.38, y: u * 0.66), controlPoint1: NSPoint(x: u * 0.1, y: u * 0.4), controlPoint2: NSPoint(x: u * 0.24, y: u * 0.58))
        piccola.close(); piccola.fill()
        cesto(NSPoint(x: u * 0.42, y: u * 0.94), largo: u * 0.24, alto: u * 0.09)
    case .albero:
        // l'occhio della vedetta: un occhio con l'albero come pupilla allungata
        let w = u * 0.92, h = u * 0.54, cy = u * 0.5
        let occhio = NSBezierPath()
        occhio.move(to: NSPoint(x: cx - w / 2, y: cy))
        occhio.curve(to: NSPoint(x: cx + w / 2, y: cy), controlPoint1: NSPoint(x: cx - w * 0.2, y: cy + h), controlPoint2: NSPoint(x: cx + w * 0.2, y: cy + h))
        occhio.curve(to: NSPoint(x: cx - w / 2, y: cy), controlPoint1: NSPoint(x: cx + w * 0.2, y: cy - h), controlPoint2: NSPoint(x: cx - w * 0.2, y: cy - h))
        occhio.close(); occhio.lineWidth = t; occhio.lineJoinStyle = .round; occhio.stroke()
        let r = u * 0.19
        NSBezierPath(ovalIn: NSRect(x: cx - r, y: cy - r, width: 2 * r, height: 2 * r)).fill()
        // la piccola coffa dentro la pupilla, nel colore di fondo
        NSColor.clear.setFill()
        let ctx = NSGraphicsContext.current!.cgContext
        ctx.setBlendMode(.clear)
        cesto(NSPoint(x: cx, y: cy + r * 0.35), largo: r * 1.0, alto: r * 0.45)
        linea(NSPoint(x: cx, y: cy - r * 0.75), NSPoint(x: cx, y: cy + r * 0.35), t * 0.45)
        ctx.setBlendMode(.normal)
        colore.setFill()
    }
}

func bitmapSimbolo(_ p: Proposta, pixel lato: Int, colore: NSColor) -> NSBitmapImageRep {
    let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: lato, pixelsHigh: lato, bitsPerSample: 8, samplesPerPixel: 4,
                               hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
    disegnaSimbolo(p, lato: CGFloat(lato), colore: colore)
    NSGraphicsContext.restoreGraphicsState()
    return rep
}

/// L'icona, come quelle degli altri tool.
func disegnaIcona(_ p: Proposta, lato: Int, colore: NSColor = verde) -> NSBitmapImageRep {
    let s = CGFloat(lato)
    let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: lato, pixelsHigh: lato, bitsPerSample: 8, samplesPerPixel: 4,
                               hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
    let m = s * 0.1
    let forma = NSBezierPath(roundedRect: NSRect(x: m, y: m, width: s - 2 * m, height: s - 2 * m), xRadius: s * 0.18, yRadius: s * 0.18)
    NSGradient(starting: colore.blended(withFraction: 0.95, of: .white)!,
               ending: colore.blended(withFraction: 0.82, of: .white)!)?.draw(in: forma, angle: -90)
    NSColor(calibratedWhite: 0, alpha: 0.08).setStroke()
    forma.lineWidth = max(1, s * 0.006); forma.stroke()
    let r = s * 0.24
    colore.setFill()
    NSBezierPath(ovalIn: NSRect(x: s / 2 - r, y: s / 2 - r, width: 2 * r, height: 2 * r)).fill()
    let q = s * 0.34
    let simbolo = bitmapSimbolo(p, pixel: max(8, Int(q)), colore: .white)
    NSImage(cgImage: simbolo.cgImage!, size: .zero).draw(in: NSRect(x: s / 2 - q / 2, y: s / 2 - q / 2, width: q, height: q))
    NSGraphicsContext.restoreGraphicsState()
    return rep
}
