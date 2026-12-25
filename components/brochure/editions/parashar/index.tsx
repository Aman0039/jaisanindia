import "./edition.css";
import { Polymers } from "../../pages/additives";
import { MasterbatchGrades, PigmentGrades } from "../../pages/grades";
import type { EditionPages } from "../types";
import { AtlasMap, AtlasShade } from "./atlas";
import { ContentsDots, ContentsList } from "./contents";
import { Back, Cover, Notes, PrintCover } from "./covers";
import { DifferenceGame, DifferenceScale } from "./difference";
import { Effect, Inorganic, Organic, Specialty } from "./families";
import { HeatPage, LightPage } from "./heat";
import { Contact, Order } from "./order";
import { PelletLeft, PelletRight } from "./pellet";
import { PigmentGrain, PigmentLight } from "./pigment";
import { PowderImage, PowderStory } from "./powder";
import { RangesLeft, RangesRight } from "./ranges";
import { Uses } from "./uses";
import { withTab } from "./with-tab";

export const parasharPages: EditionPages = {
  pages: [
    Cover,
    ContentsDots, ContentsList,
    PowderImage, PowderStory,
    PigmentLight, PigmentGrain,
    Organic, Inorganic,
    Effect, Specialty,
    HeatPage, LightPage,
    PelletLeft, PelletRight,
    RangesLeft, RangesRight,
    AtlasMap, AtlasShade,
    withTab(Polymers), Uses,
    DifferenceGame, DifferenceScale,
    withTab(PigmentGrades), withTab(MasterbatchGrades),
    Order, Contact,
    Back,
  ],
  printFront: <PrintCover />,
  printBack: <><div className="bk-page"><Back /></div><div className="bk-page"><Notes /></div></>,
};
