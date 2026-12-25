import * as G from "./group.js";
import * as I from "./industry.js";
import * as M from "./machines.js";
import * as P from "./pellets.js";
import * as W from "./powder.js";
import * as L from "./process.js";

export const scenes = {
  "colour-masterbatch": P.colourMasterbatch,
  "black-masterbatch": P.blackMasterbatch,
  "white-masterbatch": P.whiteMasterbatch,
  "additive-masterbatch": P.additiveMasterbatch,
  "organic-pigments": W.organicPigments,
  "inorganic-pigments": W.inorganicPigments,
  "effect-pigments": P.effectPigments,
  "specialty-pigments": P.specialtyPigments,
  "industry-packaging": I.packaging,
  "industry-automotive": M.automotive,
  "industry-agriculture": I.agriculture,
  "industry-pipes": I.pipes,
  "industry-textiles": I.textiles,
  "industry-appliances": M.appliances,
  "process-strands": L.processStrands,
  "lab-plaques": L.labPlaques,
  "group-petals": G.groupPetals,
  "saffron-pour": G.saffronPour,
  "powder-spectrum": W.powderSpectrum,
  "group-three": G.groupThree,
  "pellet-macro": G.pelletMacro,
  "powder-crimson": W.powderCrimson,
};
