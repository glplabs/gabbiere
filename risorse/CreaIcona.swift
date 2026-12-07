// Disegna l'icona di Gabbiere: la vedetta nella coffa (proposta H, scelta da Gian Luca il 7/12/2026),
// bianca in un cerchio verde, nella famiglia degli altri tool GLP Labs.
// Uso: bin/crea-icona
import AppKit

let uscita = CommandLine.arguments[1]
for lato in [1024, 512, 256] {
    let d = disegnaIcona(lato: lato).representation(using: .png, properties: [:])
    FileManager.default.createFile(atPath: "\(uscita)/gabbiere-\(lato).png", contents: d)
}
print("icone scritte in \(uscita)")
