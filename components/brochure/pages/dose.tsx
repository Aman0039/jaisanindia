import { DoseDemo } from "../live/dose-demo";
import { Sheet, type PageProps } from "./parts";

export function Dose({ folio }: PageProps) {
  return <Sheet folio={folio} className="bg-paper-deep"><DoseDemo /></Sheet>;
}
