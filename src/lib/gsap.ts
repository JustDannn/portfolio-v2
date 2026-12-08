"use client";

// Single place to register GSAP plugins. Import gsap from here, not from "gsap",
// so plugins are always registered before use.
// All GSAP plugins (SplitText, ScrollSmoother, MorphSVG…) are free and ship in
// the public `gsap` package; register them here when you need them.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

export { gsap, ScrollTrigger, SplitText, useGSAP };
