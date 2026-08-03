// Keep SignaturePad from recording invisible pointer strokes while a signer is
// using the typed-signature mode. See docusealco/docuseal#710.
//
// Turning the pad off is not enough on its own: pad.off() stops new strokes but
// leaves everything already recorded in pad.toData(). A signer who touches the
// canvas at all before switching to Type — including the invisible one-point
// stroke a plain click produces — still trips the "too small or simple"
// validation, which reads pad.toData() regardless of the current mode. Clear the
// recorded strokes on the way in so a typed signature is judged on its own.
export function syncSignaturePadMode (pad, isTextSignature) {
  if (!pad) return

  if (isTextSignature) {
    pad.off()
    pad.clear()
  } else {
    pad.on()
  }
}
