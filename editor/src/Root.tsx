// Composition registry. The daily run copies templates/PresenterReel.template.tsx and templates/BrandCover.template.tsx
// into src/compositions/ for today's reel and registers them here as "Today" and "TodayCover".
import React from "react";
import { Composition, Still } from "remotion";

export const FPS = 30;
export const SIZE = { width: 1080, height: 1920, fps: FPS } as const;

export const Root: React.FC = () => (
  <>
    {/* daily-run registrations go below this line */}
  </>
);
// keep the imports used so tsc doesn't flag them while the registry is empty
void Composition; void Still;
