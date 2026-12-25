import type { PageProps } from "../../pages/parts";
import { Page } from "./page";
import { PolymerList, PolymerRanges } from "./polymers-live";

export const PolymerNames = ({ folio }: PageProps) => <Page folio={folio} className="bg-paper-deep"><PolymerList /></Page>;
export const PolymerMatch = ({ folio }: PageProps) => <Page folio={folio}><PolymerRanges /></Page>;
