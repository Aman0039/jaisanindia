export type ProductKind = "masterbatch" | "pigment";
export type Grade = { code: string; name: string; use: string; dosage: string };
export type Product = {
  slug: string; name: string; kind: ProductKind; headline: string; summary: string; description: string;
  image: string; imageAlt: string; tone: string;
  specs: { label: string; value: string }[];
  polymers: string[]; processes: string[]; applications: string[];
  benefits: { title: string; body: string }[];
  grades: Grade[]; industries: string[]; keywords: string[];
};

/** Demo technical data. Replace with values from approved data sheets before launch. */
export const products: Product[] = [
  {
    slug: "colour-masterbatch", name: "Colour Masterbatch", kind: "masterbatch",
    headline: "Any colour you can hold up to the light.",
    summary: "Batch-consistent colour for film, moulding, extrusion and fibre, matched to your sample.",
    description: "Concentrated colour in a carrier resin chosen for your polymer. Send a chip, a Pantone or RAL reference, or a finished part, and we match it under the light it will be seen in.",
    image: "/renders/colour-masterbatch.webp", imageAlt: "Bands of brightly coloured masterbatch pellets", tone: "#FF6B00",
    specs: [{ label: "Pigment loading", value: "10–50%" }, { label: "Typical dosage", value: "1–5%" }, { label: "Colour tolerance", value: "ΔE < 0.5" }, { label: "Heat stability", value: "Up to 300 °C" }, { label: "Light fastness", value: "6–8 (Blue Wool)" }, { label: "Pellet size", value: "2–3 mm" }],
    polymers: ["PP", "PE", "PET", "ABS", "PS", "PA"], processes: ["Injection moulding", "Blown film", "Blow moulding", "Fibre spinning"],
    applications: ["Caps and closures", "Bottles", "Housewares", "Toys", "Non-wovens"],
    benefits: [{ title: "Matched in your polymer", body: "The same pigment looks different in PP and PET. We match in the resin you run." }, { title: "Low dosage", body: "High tint strength keeps the let-down ratio, and your cost per part, down." }, { title: "Look at it in every light", body: "Two colours can match in daylight and part company indoors. Compare the plaque in daylight, shop light and warm home light before you approve it." }],
    grades: [{ code: "SC-1100", name: "Universal moulding", use: "Housewares, crates, closures", dosage: "2–3%" }, { code: "SC-2200", name: "Film", use: "Blown and cast film", dosage: "3–5%" }, { code: "SC-3300", name: "Fibre", use: "PP multifilament and non-woven", dosage: "1–3%" }, { code: "SC-4400", name: "PET", use: "Preforms and strapping", dosage: "1–2%" }],
    industries: ["packaging", "automotive", "appliances", "textiles"], keywords: ["colour masterbatch manufacturer", "color masterbatch India", "custom colour matching plastics"],
  },
  {
    slug: "black-masterbatch", name: "Black Masterbatch", kind: "masterbatch",
    headline: "Black that is made for the sun.",
    summary: "High-jetness and UV-protective carbon black for pipe, film and moulded parts.",
    description: "Fine carbon black, fully dispersed. Choose high jetness for surfaces people see, or a pipe grade for parts that spend decades in the sun.",
    image: "/renders/black-masterbatch.webp", imageAlt: "A bed of glossy black masterbatch pellets", tone: "#1B1A1C",
    specs: [{ label: "Carbon black", value: "25–50%" }, { label: "Typical dosage", value: "2–6%" }, { label: "Particle size", value: "18–25 nm" }, { label: "Dispersion", value: "Grade ≤ 3" }, { label: "Heat stability", value: "Up to 300 °C" }, { label: "Pellet size", value: "2–3 mm" }],
    polymers: ["PE", "PP", "PS", "ABS", "PA"], processes: ["Pipe extrusion", "Blown film", "Injection moulding", "Sheet extrusion"],
    applications: ["Pressure pipe", "Mulch film", "Geomembrane", "Automotive trim", "Cable jacketing"],
    benefits: [{ title: "Built for sunlight", body: "Well-dispersed carbon black absorbs UV before it can reach the polymer." }, { title: "Clean filters", body: "Low grit and full dispersion keep screen packs running longer." }, { title: "True, neutral depth", body: "Blue or brown undertone, chosen to suit the finished part." }],
    grades: [{ code: "SB-4050", name: "Pipe", use: "HDPE pressure and drip pipe", dosage: "5–6%" }, { code: "SB-4500", name: "High jet", use: "Visible moulded trim", dosage: "2–3%" }, { code: "SB-3500", name: "Film", use: "Mulch, liner and carrier film", dosage: "3–5%" }],
    industries: ["pipes", "agriculture", "automotive"], keywords: ["black masterbatch manufacturer", "HDPE pipe grade black masterbatch", "UV stable black masterbatch"],
  },
  {
    slug: "white-masterbatch", name: "White Masterbatch", kind: "masterbatch",
    headline: "Opacity you can print on.",
    summary: "Rutile titanium dioxide for bright, opaque film, sheet and moulded goods.",
    description: "Rutile TiO₂ dispersed finely enough to hide what is behind a thin film, with a clean tone that makes printed colour look right.",
    image: "/renders/white-masterbatch.webp", imageAlt: "A bed of bright white masterbatch pellets", tone: "#F1EFEA",
    specs: [{ label: "TiO₂ content", value: "40–75%" }, { label: "Typical dosage", value: "2–10%" }, { label: "Crystal form", value: "Rutile" }, { label: "Heat stability", value: "Up to 300 °C" }, { label: "Light fastness", value: "8 (Blue Wool)" }, { label: "Pellet size", value: "2–3 mm" }],
    polymers: ["PE", "PP", "PET", "PS"], processes: ["Blown film", "Extrusion coating", "Injection moulding", "Fibre spinning"],
    applications: ["Milk film", "Labels", "Raffia", "Hygiene film", "Thermoformed cups"],
    benefits: [{ title: "Hides at low gauge", body: "Fine dispersion gives more opacity per gram, so film can run thinner." }, { title: "Steady printing", body: "Even surface energy after corona treatment helps ink sit and stay." }, { title: "Resists yellowing", body: "Surface-treated TiO₂ and a clean carrier keep white looking white." }],
    grades: [{ code: "SW-7000", name: "High load film", use: "Milk, courier and laminate film", dosage: "4–8%" }, { code: "SW-6000", name: "Moulding", use: "Thin-wall containers, closures", dosage: "2–4%" }, { code: "SW-5000", name: "Raffia and fibre", use: "Tape, sacks and non-woven", dosage: "2–4%" }],
    industries: ["packaging", "textiles", "appliances"], keywords: ["white masterbatch manufacturer", "TiO2 masterbatch film grade", "raffia white masterbatch"],
  },
  {
    slug: "additive-masterbatch", name: "Additive Masterbatch", kind: "masterbatch",
    headline: "Performance you can feel but never see.",
    summary: "UV, slip, anti-block, anti-static, antioxidant and flame-retardant function in pellet form.",
    description: "Function, concentrated. Add weather resistance, slip or static control at the hopper without handling powders or changing your base resin.",
    image: "/renders/additive-masterbatch.webp", imageAlt: "Translucent amber additive masterbatch pellets", tone: "#D9A441",
    specs: [{ label: "Active content", value: "5–50%" }, { label: "Typical dosage", value: "0.5–15%" }, { label: "Appearance", value: "Natural to translucent" }, { label: "Heat stability", value: "Up to 280 °C" }, { label: "Carrier", value: "PE, PP or universal" }, { label: "Pellet size", value: "2–3 mm" }],
    polymers: ["PE", "PP", "PS", "ABS", "PA"], processes: ["Blown film", "Injection moulding", "Pipe extrusion", "Fibre spinning"],
    applications: ["Greenhouse film", "Stadium seating", "Electronics packaging", "Cable conduit"],
    benefits: [{ title: "No powder on the floor", body: "Pre-dispersed pellets dose cleanly and keep the plant safer." }, { title: "Stack functions", body: "Combine UV, slip and colour in one pellet to free up a feeder." }, { title: "Dosage guidance", body: "We recommend a let-down for your gauge, climate and service life." }],
    grades: [{ code: "SA-100", name: "UV stabiliser", use: "Outdoor film and mouldings", dosage: "1–4%" }, { code: "SA-200", name: "Slip and anti-block", use: "Packaging film", dosage: "1–3%" }, { code: "SA-300", name: "Anti-static", use: "Electronics and powder packaging", dosage: "1–3%" }, { code: "SA-400", name: "Flame retardant", use: "Conduit and housings", dosage: "3–15%" }],
    industries: ["agriculture", "packaging", "appliances", "pipes"], keywords: ["additive masterbatch", "UV stabiliser masterbatch", "anti-static masterbatch India"],
  },
  {
    slug: "organic-pigments", name: "Organic Pigments", kind: "pigment",
    headline: "Clean, saturated colour at low loadings.",
    summary: "High-chroma azo, phthalocyanine and quinacridone pigments for plastics, inks and coatings.",
    description: "Bright, transparent pigments with high tint strength. Selected and milled for easy dispersion in plastics, inks and coatings.",
    image: "/renders/organic-pigments.webp", imageAlt: "A heap of vivid magenta organic pigment powder", tone: "#C2185B",
    specs: [{ label: "Chemistry", value: "Azo, phthalo, quinacridone" }, { label: "Heat stability", value: "200–300 °C" }, { label: "Light fastness", value: "5–8 (Blue Wool)" }, { label: "Oil absorption", value: "35–60 g/100 g" }, { label: "Transparency", value: "High" }, { label: "Pack size", value: "25 kg" }],
    polymers: ["PE", "PP", "PVC", "PS"], processes: ["Compounding", "Ink dispersion", "Coating dispersion"],
    applications: ["Masterbatch", "Printing ink", "Industrial paint", "Rubber"],
    benefits: [{ title: "High tint strength", body: "Less pigment reaches the same depth." }, { title: "Transparent shades", body: "Suited to tinted bottles, film and process inks." }, { title: "Low-warp options", body: "Grades selected to limit shrinkage effects in HDPE." }],
    grades: [{ code: "SP-15", name: "Phthalo blue", use: "Plastics and inks", dosage: "As required" }, { code: "SP-07", name: "Phthalo green", use: "Plastics and coatings", dosage: "As required" }, { code: "SP-22", name: "Quinacridone magenta", use: "Automotive and packaging", dosage: "As required" }],
    industries: ["packaging", "textiles"], keywords: ["organic pigments manufacturer India", "phthalocyanine blue pigment", "pigments for plastics"],
  },
  {
    slug: "inorganic-pigments", name: "Inorganic Pigments", kind: "pigment",
    headline: "Mineral colour that shrugs off heat and weather.",
    summary: "Iron oxides, mixed metal oxides and ultramarine for demanding, long-life parts.",
    description: "Opaque, stable and economical. Mineral pigments for parts that face high processing heat, chemicals or years outdoors.",
    image: "/renders/inorganic-pigments.webp", imageAlt: "Heaps of red, ochre and blue mineral pigment powder", tone: "#A3431F",
    specs: [{ label: "Chemistry", value: "Fe₂O₃, MMO, ultramarine" }, { label: "Heat stability", value: "Up to 800 °C (MMO)" }, { label: "Light fastness", value: "8 (Blue Wool)" }, { label: "Weather fastness", value: "4–5 (Grey Scale)" }, { label: "Opacity", value: "High" }, { label: "Pack size", value: "25 kg" }],
    polymers: ["PE", "PP", "PVC", "PA", "ABS"], processes: ["Compounding", "Coating dispersion", "Dry blending"],
    applications: ["Window profile", "Roofing sheet", "Engineering plastics", "Construction products"],
    benefits: [{ title: "Outdoor life", body: "Excellent weather and light fastness, year after year." }, { title: "High heat", body: "Stable through engineering-polymer processing temperatures." }, { title: "Low migration", body: "Mineral particles stay where you put them." }],
    grades: [{ code: "SM-101", name: "Iron oxide red", use: "Roofing, pipe, construction", dosage: "As required" }, { code: "SM-313", name: "Iron oxide yellow", use: "Construction, coatings", dosage: "As required" }, { code: "SM-29", name: "Ultramarine blue", use: "Plastics, laundry, coatings", dosage: "As required" }],
    industries: ["pipes", "automotive"], keywords: ["inorganic pigments India", "iron oxide pigment for plastics", "ultramarine blue pigment"],
  },
  {
    slug: "effect-pigments", name: "Effect Pigments", kind: "pigment",
    headline: "Colour that moves when you do.",
    summary: "Pearl, metallic and colour-shift finishes that take the place of paint.",
    description: "Mica, glass and aluminium flakes that catch light and shift with the viewing angle. Moulded-in finishes can remove a painting step entirely.",
    image: "/renders/effect-pigments.webp", imageAlt: "Pearlescent pellets shifting between violet and gold", tone: "#7A6A9C",
    specs: [{ label: "Base", value: "Mica, glass, aluminium" }, { label: "Particle size", value: "10–150 µm" }, { label: "Typical dosage", value: "0.5–3%" }, { label: "Heat stability", value: "Up to 300 °C" }, { label: "Finish", value: "Satin to sparkle" }, { label: "Pack size", value: "10 or 25 kg" }],
    polymers: ["PP", "PET", "ABS", "PS"], processes: ["Injection moulding", "Blow moulding", "Extrusion"],
    applications: ["Cosmetics packaging", "Appliance fascia", "Automotive interior", "Gift film"],
    benefits: [{ title: "Skip the paint shop", body: "Moulded-in effect cuts a process step and makes parts easier to recycle." }, { title: "Flow-line advice", body: "We review gate position and flake size with you before tooling is fixed." }, { title: "Layered colour", body: "Pair with transparent organics for real depth." }],
    grades: [{ code: "SE-10", name: "Silver pearl", use: "Cosmetics, caps", dosage: "1–2%" }, { code: "SE-30", name: "Gold pearl", use: "Premium packaging", dosage: "1–2%" }, { code: "SE-50", name: "Colour shift", use: "Appliances, automotive", dosage: "0.5–2%" }],
    industries: ["packaging", "automotive", "appliances"], keywords: ["pearlescent pigments for plastics", "effect pigments India", "metallic masterbatch"],
  },
  {
    slug: "specialty-pigments", name: "Specialty Pigments", kind: "pigment",
    headline: "Glow, warn, react.",
    summary: "Fluorescent, phosphorescent and thermochromic pigments for safety and product design.",
    description: "Pigments that do something. Daylight fluorescents for safety, glow-in-the-dark for signage, and heat-reactive colour for packaging that signals temperature.",
    image: "/renders/specialty-pigments.webp", imageAlt: "Glowing green phosphorescent pellets in the dark", tone: "#4C9A2A",
    specs: [{ label: "Types", value: "Fluorescent, glow, thermochromic" }, { label: "Heat stability", value: "180–280 °C" }, { label: "Typical dosage", value: "1–10%" }, { label: "Glow duration", value: "Up to 8 h (visible)" }, { label: "Switch temperature", value: "15–65 °C" }, { label: "Pack size", value: "5 or 25 kg" }],
    polymers: ["PP", "PE", "PS", "ABS"], processes: ["Injection moulding", "Extrusion", "Coating dispersion"],
    applications: ["Safety products", "Fishing gear", "Toys", "Temperature-indicating packs"],
    benefits: [{ title: "Seen sooner", body: "Fluorescents stand out in poor light and bad weather." }, { title: "Works without power", body: "Glow pigments charge in ordinary light." }, { title: "Processing support", body: "These pigments are sensitive. We help you set temperature and shear." }],
    grades: [{ code: "SX-10", name: "Daylight fluorescent", use: "Safety, sports, toys", dosage: "1–3%" }, { code: "SX-20", name: "Long glow", use: "Signage, switches", dosage: "5–10%" }, { code: "SX-30", name: "Thermochromic", use: "Drinkware, packs", dosage: "2–5%" }],
    industries: ["packaging", "appliances"], keywords: ["fluorescent pigments plastics", "glow in the dark masterbatch", "thermochromic pigment India"],
  },
];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const masterbatches = products.filter((p) => p.kind === "masterbatch");
export const pigments = products.filter((p) => p.kind === "pigment");
export const allPolymers = [...new Set(products.flatMap((p) => p.polymers))];
