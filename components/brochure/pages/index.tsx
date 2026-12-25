import { DoseDemo } from "../live/dose-demo";
import { AdditiveNeeds, Polymers } from "./additives";
import { ColourText, ColourWall } from "./colour";
import { BackCover, FrontCover } from "./covers";
import { MasterbatchGrades, PigmentGrades } from "./grades";
import { IndustriesLeft, IndustriesRight } from "./industries";
import { MasterbatchExplained } from "./masterbatch";
import { AboutStatement, AboutTimeline, Contents, InsideCover } from "./opening";
import { OrderImage, OrderSteps } from "./order";
import { Sheet } from "./parts";
import { ProcessLeft, ProcessRight } from "./process";
import { QualityProof, QualityTest } from "./quality";
import { BlackImage, BlackText, PigmentLead, PigmentRange, WhiteDetail, WhiteHeadline } from "./ranges";

/** All 28 pages in reading order. Openings are listed in content/brochure.ts. */
export const brochurePages = [
  <FrontCover key="cover" />,
  <InsideCover key="inside" />, <Contents key="contents" />,
  <AboutStatement key="about" />, <AboutTimeline key="timeline" />,
  <MasterbatchExplained key="masterbatch" />, <Sheet key="dose" folio={7} className="bg-paper-deep"><DoseDemo /></Sheet>,
  <ColourWall key="wall" />, <ColourText key="colour" />,
  <BlackImage key="black-image" />, <BlackText key="black" />,
  <WhiteHeadline key="white" />, <WhiteDetail key="white-detail" />,
  <AdditiveNeeds key="additives" />, <Polymers key="polymers" />,
  <PigmentLead key="pigments" />, <PigmentRange key="pigment-range" />,
  <ProcessLeft key="process" />, <ProcessRight key="process-2" />,
  <IndustriesLeft key="industries" />, <IndustriesRight key="industries-2" />,
  <QualityTest key="quality" />, <QualityProof key="proof" />,
  <MasterbatchGrades key="grades" />, <PigmentGrades key="grades-2" />,
  <OrderImage key="order-image" />, <OrderSteps key="order" />,
  <BackCover key="back" />,
];
