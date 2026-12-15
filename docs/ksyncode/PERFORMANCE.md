# Measurement protocol

Chrome on Windows, desktop 1440 × 900 and emulated phone 390 × 844. Use three independent contexts, each followed by a second visit in the same context. Compare navigation timing, resource transfer, layout shifts and animation frames under the same scroll interaction. A synthetic interaction is not field INP.

Lighthouse 13.8 baseline on the previous production domain scored 91 desktop and 87 mobile. Local production build scored 100 and 99 with LCP 0.6 s and 2.1 s, CLS 0. Accessibility, best practices and SEO all scored 100 locally. The 1080px hero weighs 186326 bytes and narrow viewports select the smaller source. New production metrics require an independent run after deployment.
