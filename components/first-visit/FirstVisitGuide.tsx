"use client";

import dynamic from "next/dynamic";
import { isFirstVisitStop } from "./firstVisit.stops";
import { useFirstVisitStep } from "./useFirstVisit";

// Only someone in the middle of a first visit downloads the guide.
const FirstVisitStopCard = dynamic(() => import("./FirstVisitStopCard"), {
  ssr: false,
});

export default function FirstVisitGuide() {
  const step = useFirstVisitStep();
  return isFirstVisitStop(step) ? <FirstVisitStopCard stop={step} /> : null;
}
