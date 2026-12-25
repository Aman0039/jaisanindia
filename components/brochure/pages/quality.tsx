import { ToleranceTest } from "../live/tolerance-test";
import { Sheet } from "./parts";

export function QualityTest() {
  return <Sheet className="on-pigment"><ToleranceTest /></Sheet>;
}
