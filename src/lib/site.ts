export const img = (id: string, w = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;
export const srcSet = (id: string) =>
  [640, 1024, 1600, 2200].map((w) => `${img(id, w)} ${w}w`).join(", ");

export const capabilities = [
  { slug: "apparel-manufacturing", title: "Apparel Manufacturing", desc: "End-to-end production from first sample to bulk order.", img: "photo-1558769132-cb1aea458c5e" },
  { slug: "garment-production", title: "Garment Production", desc: "Organised lines built for consistency at scale.", img: "photo-1604176354204-9268737828e4" },
  { slug: "fabric-selection", title: "Fabric Selection", desc: "Material guidance matched to fit, feel and purpose.", img: "photo-1528459801416-a9e53bbf4e17" },
  { slug: "cutting-preparation", title: "Cutting & Preparation", desc: "Accurate pattern work and careful lay planning.", img: "photo-1620799139834-6b8f844fbe61" },
  { slug: "sewing-stitching", title: "Sewing & Stitching", desc: "Skilled operators and well-maintained machinery.", img: "photo-1605518216938-7c31b7b14ad0" },
  { slug: "finishing-packaging", title: "Finishing & Packaging", desc: "Pressing, trimming, tagging and retail-ready packing.", img: "photo-1489987707025-afc232f7ea0f" },
  { slug: "quality-control", title: "Quality Control", desc: "Inspection at every stage, not only at the end.", img: "photo-1581091226825-a6a2a5aee158" },
  { slug: "custom-solutions", title: "Custom Apparel Solutions", desc: "Programmes built around your brand and specification.", img: "photo-1556905055-8f358a7a47b2" },
];

export const processSteps = [
  { n: "01", title: "Concept & Design", desc: "We translate your brief, references and tech packs into a clear development plan.", img: "photo-1513094735237-8f2714d57c13" },
  { n: "02", title: "Material Selection", desc: "Fabrics, trims and colours are sourced and approved against your requirements.", img: "photo-1586023492125-27b2c045efd7" },
  { n: "03", title: "Production Planning", desc: "Timelines, line allocation and checkpoints are set before cutting begins.", img: "photo-1531297484001-80022131f5a1" },
  { n: "04", title: "Garment Manufacturing", desc: "Cutting, sewing and assembly run on organised, monitored production lines.", img: "photo-1517466787929-bc90951d0974" },
  { n: "05", title: "Quality Inspection", desc: "Measurements, seams and finishes are checked in-line and before packing.", img: "photo-1590874103328-eac38a683ce7" },
  { n: "06", title: "Finishing & Delivery", desc: "Garments are pressed, packed to spec and dispatched on schedule.", img: "photo-1566576912321-d58ddd7a6088" },
];

export const productCategories = ["T-shirts", "Polo shirts", "Hoodies", "Sweatshirts", "Sportswear", "Custom Apparel"] as const;

export const navItems = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/capabilities", label: "Capabilities", menu: "capabilities" },
  { to: "/manufacturing", label: "Manufacturing" },
  { to: "/products", label: "Products", menu: "products" },
  { to: "/sustainability", label: "Sustainability" },
] as const;

export const footerLinks = [
  { title: "Company", links: [["/about", "About Sparx"], ["/process", "Our Process"], ["/quality", "Quality Assurance"], ["/sustainability", "Sustainability"]] },
  { title: "Services", links: [["/capabilities", "Capabilities"], ["/manufacturing", "Manufacturing"], ["/products", "Products"], ["/quote", "Get a Quote"]] },
  { title: "Clients", links: [["/portal", "Client Portal"], ["/contact", "Contact Us"], ["/auth", "Sign in"]] },
] as const;
