# Interface in Motion

The public renderer emits the full content. studio.js mounts interaction handlers under the current route signal. refresh creates one GSAP context per profile. CSS handles local states. The shared image is an independent layer above the persistent shell. No native transition API is required for project navigation.

Cleanup keys in the table refer to actual lifetimes. CSS ends on state change or element removal. Route uses scope.abort and removes the old main. Scene uses registry.abort, removes the ticker callback and reverts the GSAP context. Bridge aborts the previous journey, cancels animations and empties the layer. Modal uses a native dialog with animation cancellation, focus return and route cleanup.

|Pattern and purpose|Component and trigger|Desktop|Phone|Reduced motion|Cleanup|
|---|---|---|---|---|---|
|01 Wordmark reveal for identity|Header entry|Reveal text horizontally|Same|Immediate|CSS|
|02 Mark alignment|Header entry|Rotate to final angle|Same|Still|CSS|
|03 Headline reading order|Hero entry|Two line masks|Narrow independent lines|Visible|CSS|
|04 Interface assembly|Hero entry|Stagger tilted captures|Compact stacked captures|Static stack|CSS|
|05 Drawing surface|Hero entry|Open background grid|Wider grid spacing|Fixed|CSS|
|06 Film selection|Thumbnail press|Reorder panels in depth|Touch or swipe|Instant order|Route|
|07 Hero focus|Reel scroll|Expand toward centre|Rise vertically and expand|Fixed|Scene|
|08 Depth separation|Reel scroll|Move rear panels away|Reduced travel|Fixed|Scene|
|09 Title handoff|Reel scroll|Track left then exit|Vertical retreat|Readable title|Scene|
|10 Colour handoff|End of reel|Green to carbon|Same|Carbon|Scene|
|11 Exhibition sightline|Runway scroll|Sticky stage|Shorter sticky stage|Sequential list|Scene|
|12 Project exchange|Runway scroll|Horizontal entry over receding image|Vertical entry|Stacked list|Scene|
|13 Project caption aperture|Runway progress|Open caption mask|Same|Open|Scene|
|14 Word emphasis|Intro scroll|Progressive ink colour|Same|Full contrast|Scene|
|15 Reading position|Document scroll|Edge progress|Touch scroll progress|No tracker|Scene|
|16 Section framing|Chapter entry|Horizontal heading crop|Same|Visible|Scene|
|17 Processing graph|Flow entry|Draw three SVG tracks|Scaled viewBox|Complete diagram|Scene|
|18 Stage sequence|Flow entry|Nodes settle in order|Smaller nodes|Full graph|Scene|
|19 Service targeting|Row hover or focus|Trace underline and shift label|Tap disclosure|Immediate|CSS|
|20 Service evidence|Open row|Image aperture|Wide example on tap|Visible example|Route|
|21 Disclosure state|Open summary|Cross turns into close symbol|Same|Static state|CSS|
|22 Stack relationships|Capabilities entry|Draw dotted connection|Single column|Static line|Scene|
|23 Technology focus|Group selection|Highlight and reveal stack|Accordion|Native disclosure|Route|
|24 Process progression|Timeline scroll|Vertical path and numbered stage rotation|Touch progress|Open stages|Scene|
|25 Experiment preview|Lab hover or focus|Rotate and enlarge capture|Press to launch|Static image|CSS|
|26 Curved selection|Work arrows|Yaw and z-depth|Condensed scale|Instant|Route|
|27 Drag feedback|Pointer movement|Bounded horizontal tracking|Native vertical scroll remains|Swipe still selects|Route|
|28 Counter response|New active work|Roll counter|Same|Immediate|Route|
|29 Layout continuity|Mode selection|Named image transition or measured transform|Same|Direct switch|Route|
|30 Image framing|Grid focus|Crop and zoom|Tap opens detail|Still|CSS|
|31 Index inspection|Row hover|Pointer-following masked preview|Inline thumbnail|Inline thumbnail|Scene|
|32 Row targeting|Index focus|Title shifts and arrow turns|Tap feedback|Immediate|CSS|
|33 Magnetic action|CTA pointer|Bounded attraction on ticker|Press compression|Static|Scene|
|34 Action fill|CTA hover or focus|Fill from below and rotate arrow|Press|Static|CSS|
|35 Label roll|Navigation hover or focus|Second baseline enters|Touch link selection|Still|CSS|
|36 Menu choreography|Open menu|Masked curtain and staggered links|Full screen|Immediate|Route|
|37 Context preview|Menu focus|Swap image with mask|Compact preview|Immediate|Route|
|38 Destination curtain|Internal navigation|Start before fetch|Same|No curtain|Bridge|
|39 Shared screenshot|Open work|Measure and expand source to hero|Touch expansion|Direct navigation|Bridge|
|40 Reverse route|Browser Back|Shrink to visible restored source|Same|Restore state|Bridge|
|41 Study opening|Case mount|Mask title then stagger metadata|Same|Visible|Scene|
|42 Feature walkthrough|Scroll facts|Sticky image changes by section|Paired columns|Static comparison and gallery|Scene|
|43 Inspection affordance|Gallery pointer|Perspective and plus mark|Tap|Direct access|Scene|
|44 Viewer continuity|Open or dismiss|Image travels to and from source|Same|Direct dialog|Modal|
|45 Photo stepping|Lightbox arrows|Keyboard and controls|Swipe when unzoomed|Direct change|Modal|
|46 Studio signature|Footer arrival|Wordmark tracks and expands|Same|Fixed|Scene|
|47 Brand approach|About scroll|Interface assembly straightens|Touch progress|Still|Scene|

## Verification

Run node scripts/verify-hero-lock.cjs with FOLIO_BASE_URL and EVIDENCE_DIR to record both Chrome sizes. Run node scripts/verify-project-bridge.cjs to disable the native transition API and measure distinct rectangles for five entry points in both directions. The checks use a fresh browser profile. A browser recording is not a field measurement of input latency.

## Scroll and image ownership · December 2026

One runway trigger maps scroll directly to 13 boundaries for the original 14 featured entries. Desktop travel per boundary is 40svh and phone travel is 36svh. The middle 72% reveals the next opaque surface through a directional inset. The active caption and link switch together halfway. Phones anchor both shots at the same top offset. A late decode rechecks the latest progress. The prior surface remains usable until a successor is ready. Native reading order survives script failure or reduced motion. Scene teardown clears masks, inert and hidden state.

High quality uses one Lenis ticker. A sequence of slow samples disables smooth scrolling for the document. Touch, Save-Data and reduced motion keep native scrolling. Route requests keep the old document visible, cap speculative HTML at two entries for 20 seconds, and wait up to 1.2 seconds for destination cover decode. The 420 ms shared image flight uses one uniform scale. Gallery replacement is revision checked.

The public catalogue remains at 16. YPAB Academic appears in Work and its case page, with five local student views from the disposable academic seed at 63cfa85. No private production session was used. The wedding invitation shows the public entry screen. The student grade calculator is empty. The ticket detail popup is small in the deployed layout. Initial splash, duplicate and incomplete captures were rejected and retried. The capture ledger records previous filenames and reviewed input hashes. Use capture-project-media.cjs with a local-only demo fixture, and capture-lab.cjs with localhost port 3210. Review new images outside the repo, then use publish-reviewed.py and check-project-media.py. Never commit the fixture.

The project-shots route checks a catalogue-derived Set. Browser cache lifetime is 120 seconds and shared TTL is 300 seconds. For withdrawal suppress the slug, redeploy, purge CDN paths and restrict old deployments. Existing downloads cannot be revoked. Rollback restores the f5d469f deployment with its matching allowlist, after checking suppression requirements.
