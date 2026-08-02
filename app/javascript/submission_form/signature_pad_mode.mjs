// Keep SignaturePad from recording invisible pointer strokes while a signer is
// using the typed-signature mode. See docusealco/docuseal#710.
export function syncSignaturePadMode (pad, isTextSignature) {
  if (!pad) return

  if (isTextSignature) {
    pad.off()
  } else {
    pad.on()
  }
}
