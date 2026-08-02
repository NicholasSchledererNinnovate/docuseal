# Ninnovate downstream patches

## `3.1.6-ninnovate.1` — typed-signature pointer isolation

Base: upstream DocuSeal `3.1.6` (`7ce6c29f4dfe62beceb97a21b6f49b995488ec1e`).

The signer canvas now disables `SignaturePad` pointer capture while Type mode
is active and restores it in Draw mode. This prevents a click on the rendered
typed preview from recording an invisible one-point stroke and triggering the
"Signature is too small or simple" validator.

Tracking: [docusealco/docuseal#710](https://github.com/docusealco/docuseal/issues/710).

Remove this patch and return to the official image only after an upstream
release contains an equivalent fix and passes `npm run test:signature-pad-mode`
plus a live typed-and-drawn signer smoke test.

The modified source remains public in this fork to satisfy the upstream AGPL
distribution obligations for the published container image.
