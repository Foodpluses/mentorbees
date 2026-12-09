import type { CSSProperties } from "react";

/** Shared navy surface used by portal hero + footer so they read as one system. */
export const portalSurfaceStyle: CSSProperties = {
  background:
    "radial-gradient(ellipse at 12% 0%, rgba(201,162,39,0.16), transparent 42%), radial-gradient(ellipse at 88% 100%, rgba(47,107,237,0.10), transparent 40%), linear-gradient(165deg, #1a2740 0%, #122033 48%, #0c1422 100%)",
};

export const portalDotOverlayStyle: CSSProperties = {
  backgroundImage:
    "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.7) 1px, transparent 0)",
  backgroundSize: "22px 22px",
};
