/** Demo content. Certificates and the testimonial must be verified before launch. */
export const certifications = [
  { name: "ISO 9001:2015", scope: "Quality management system" },
  { name: "REACH", scope: "Substance compliance for export to the EU" },
  { name: "RoHS", scope: "Restricted substances in electrical goods" },
  { name: "NABL", scope: "Accredited in-house testing laboratory" },
] as const;

export const testimonial = {
  quote:
    "Their colour holds from batch to batch, and when we have a question on the line the technical team answers within hours.",
  name: "Rajesh Patel",
  role: "Managing Director, Sunrise Plastics",
} as const;

export const values = [
  { title: "Make it here", body: "Swarajya means self-rule. We formulate, compound and test in Maharashtra, so the people who made your batch are the people who answer for it." },
  { title: "Measure, then promise", body: "A colour is a number before it is a name. We agree the tolerance with you first, then hold every batch to it." },
  { title: "Waste less", body: "Better dispersion means lower dosage, fewer rejects and less regrind. That is good for your margin and for the material." },
] as const;

export const timeline = [
  { year: "2010", title: "One line, one shed", body: "Swarajya starts in Nagpur with a single twin-screw line making black masterbatch for local pipe makers." },
  { year: "2014", title: "The colour lab opens", body: "Spectrophotometers replace the light booth as the final word on a match." },
  { year: "2018", title: "White and additive ranges", body: "Film-grade white and functional additives join the portfolio." },
  { year: "2022", title: "Export begins", body: "First shipments leave for customers in Southeast Asia and the Gulf." },
  { year: "2025", title: "Twelve lines", body: "Annual capacity reaches 50,000 tonnes across twelve compounding lines." },
] as const;
