import "./edition.css";
import { MasterbatchGrades, PigmentGrades } from "../../pages/grades";
import type { EditionPages } from "../types";
import { Back, Contents, Cover, Inside, PrintBack, PrintFront } from "./covers";
import { DosePage, DoseReckoner } from "./dose";
import { MakingLead, MakingSteps } from "./making";
import { NameOwn, NameRule } from "./name";
import { ContactPage, OrderPage } from "./ordering";
import { PelletMacro, PelletOpen } from "./pellet";
import { PigmentsHigh, PigmentsLow } from "./pigments";
import { PolymerMatch, PolymerNames } from "./polymers";
import { AdditiveAnswers, AdditivePicture, Black, ColourFan, ColourLead, White } from "./ranges";
import { UsesList, UsesPicture } from "./uses";

/** The book of the name: what swarajya means, then the pellet, then everything you can do with it. */
export const swarajyaPages: EditionPages = {
  pages: [
    Cover,
    Inside, Contents,
    NameOwn, NameRule,
    PelletMacro, PelletOpen,
    DosePage, DoseReckoner,
    ColourLead, ColourFan,
    Black, White,
    AdditivePicture, AdditiveAnswers,
    PolymerNames, PolymerMatch,
    MakingLead, MakingSteps,
    PigmentsLow, PigmentsHigh,
    UsesPicture, UsesList,
    MasterbatchGrades, PigmentGrades,
    OrderPage, ContactPage,
    Back,
  ],
  printFront: <PrintFront />,
  printBack: <PrintBack />,
};
