# Measurement protocol

## 16 December 2026 · scroll and media preview

Local Next production server on port 3210, route /id, baseline f5d469f and revised runtime 8b2cf57. Chrome 159.0.8154.59, Windows, loopback without network shaping. Phone and tablet are touch emulation at 2× CPU throttling. Three fresh contexts per desktop/phone, one cold then one repeat visit per context. One tablet pair. First cold run includes CDP tracing and screen recording. Run scripts/measure-fluid.cjs with EVIDENCE_DIR set separately for each build.

|Viewport|Cache|Initial transfer B before → after|Median run p95 ms before → after|Observed LCP ms before → after|Worst interval ms after|Intervals over 33 ms after|
|---|---|---|---|---|---|---|
|1440×900|cold|931339 → 525759|17 → 16.9|3448 → 344|33.4|1/681|
|1440×900|warm|555111 → 9975|16.9 → 17.3|3376 → 244|32.6|0/681|
|390×844|cold|459006 → 245028|16.8 → 16.8|3928 → 504|34.2|2/681|
|390×844|warm|299755 → 9375|16.8 → 16.8|3756 → 444|33.3|2/681|
|768×1024|cold|670172 → 456194|16.8 → 17.1|1540 → 1548|49.8|2/227|
|768×1024|warm|300055 → 9675|16.8 → 16.8|3792 → 636|33.4|1/227|

Resource Timing sampled after fonts and hero decode. Scroll intervals are rAF proxies. Trace filmstrips contain 240, 264 and 280 screenshots after the change respectively. No long tasks starting during the scripted scroll or page errors in the 14 revised runs. Median CLS rounded to 0. Motion code and vendors transferred 65,045 bytes in a separate desktop run. Desktop warm and tablet cold frame times increased slightly. The shorter scroll distance and changing LCP candidates affect this comparison. LCP is the latest observer value during this scripted journey. Event Timing returned no qualifying interaction in that measurement, so INP remains unknown. Physical devices and field data were unavailable.

## Earlier measurements

Chrome on Windows. Compare cold and warm visits using three fresh contexts for each viewport, then a repeat visit within the same context. Use desktop 1440 × 900 and phone emulation 390 × 844. The interaction observer reports synthetic event durations, not field INP.

The last public release measured Lighthouse performance 99 on desktop and a median of 82 on mobile. The rebuilt local production bundle measured 100 and 91, with LCP 0.6 and 2.4 seconds and CLS 0. These results cover different network conditions. Accessibility, best practices and SEO scored 100 locally. Use the production run to evaluate delivery.

The hero requests the selected cover at high priority. Other screens have smaller size hints. Case detail galleries stay on their own routes. Coarse pointers skip the virtual wheel library. Fine-pointer motion consumes at most one pointer sample per GSAP tick. The entire motion scene is removed in reduced mode.