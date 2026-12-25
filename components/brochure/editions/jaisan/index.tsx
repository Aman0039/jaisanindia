import "./edition.css";
import { ColourWall } from "../../pages/colour";
import { MasterbatchGrades, PigmentGrades } from "../../pages/grades";
import { Polymers } from "../../pages/additives";
import { QualityTest } from "../../pages/quality";
import type { EditionPages } from "../types";
import { Address, DirectorPage, Group, Panels, Standards } from "./company";
import { BackCover, Contents, Cover, Endpaper, PrintFront } from "./front";
import { ContactPage, OrderPage } from "./order";
import { AdditivePicker, AdditiveWindow, Anatomy, BlackPage, DosePage, PigmentCover, PigmentHeat, ShadePage, WhitePage } from "./ranges";
import { Colonnade, LineLeft, LineRight } from "./works";

export const jaisanPages: EditionPages = {
  pages: [
    Cover,
    Endpaper, Contents,
    Group, Panels,
    Address, DirectorPage,
    Standards, QualityTest,
    Anatomy, DosePage,
    ColourWall, ShadePage,
    BlackPage, WhitePage,
    AdditiveWindow, AdditivePicker,
    PigmentCover, PigmentHeat,
    LineLeft, LineRight,
    Colonnade, Polymers,
    MasterbatchGrades, PigmentGrades,
    OrderPage, ContactPage,
    BackCover,
  ],
  printFront: <PrintFront />,
  printBack: <><div className="bk-page"><BackCover /></div><div className="bk-page"><Endpaper /></div></>,
};
