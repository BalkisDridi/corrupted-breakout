export const SITE_MODULES = [
  { id: "TOP_NAV", label: "Header & Nav", selector: "header.site-nav" },
  { id: "HERO_STAGE", label: "Hero Banner", selector: "section.hero" },
  { id: "CATALOG_GRID", label: "Exhibit Cards", selector: "div.card-grid" },
  { id: "ARCHIVE_FOOTER", label: "Footer & Index", selector: "footer.meta-bar" },
];

export const ARCHIVE_BRICKS = [
  // Row 1: Environment
  { id: "env-1", year: 1972, name: "Biosphere Telemetry", category: "Environment", siteModule: "TOP_NAV", powerup: "WIDE", description: "Early orbital and ground sensors tracking atmospheric shifts." },
  { id: "env-2", year: 1998, name: "Reforestation Grid", category: "Environment", siteModule: "HERO_STAGE", powerup: null, description: "Satellite canopy mapping used to guide regional recovery." },
  { id: "env-3", year: 2016, name: "Oceanic Desalination", category: "Environment", siteModule: "CATALOG_GRID", powerup: "PIERCE", description: "Low-energy membrane filtration for coastal resilience." },
  { id: "env-4", year: 2024, name: "Mycelium Bio-Bricks", category: "Environment", siteModule: "CATALOG_GRID", powerup: null, description: "Structural blocks grown from agricultural waste and fungi." },
  { id: "env-5", year: 2032, name: "Carbon Capture", category: "Environment", siteModule: "ARCHIVE_FOOTER", powerup: "MULTI", description: "Direct air and industrial capture systems restoring balance." },

  // Row 2: Technology
  { id: "tech-1", year: 1969, name: "Packet Switching", category: "Technology", siteModule: "TOP_NAV", powerup: null, description: "Resilient node-to-node routing that survived link failures." },
  { id: "tech-2", year: 1989, name: "Hypertext Nodes", category: "Technology", siteModule: "HERO_STAGE", powerup: "MULTI", description: "Linked documents forming a navigable web of knowledge." },
  { id: "tech-3", year: 2007, name: "Open Mesh Radio", category: "Technology", siteModule: "CATALOG_GRID", powerup: null, description: "Peer-to-peer local relays keeping communities connected." },
  { id: "tech-4", year: 2019, name: "Edge Compiler", category: "Technology", siteModule: "CATALOG_GRID", powerup: "WIDE", description: "Compact runtimes executing logic directly on local devices." },
  { id: "tech-5", year: 2028, name: "Tactile Haptics", category: "Technology", siteModule: "ARCHIVE_FOOTER", powerup: "PIERCE", description: "Fine-grained force feedback translating data into touch." },

  // Row 3: Space
  { id: "spc-1", year: 1961, name: "Orbital Trajectory", category: "Space", siteModule: "TOP_NAV", powerup: "PIERCE", description: "Precision telemetry keeping craft locked in low Earth orbit." },
  { id: "spc-2", year: 1977, name: "Deep Space Relay", category: "Space", siteModule: "HERO_STAGE", powerup: null, description: "High-gain dishes pulling faint signals across millions of kilometers." },
  { id: "spc-3", year: 1990, name: "Orbital Optics", category: "Space", siteModule: "CATALOG_GRID", powerup: "WIDE", description: "Above-atmosphere mirrors capturing unfiltered starlight." },
  { id: "spc-4", year: 2012, name: "Rover Entry Descent", category: "Space", siteModule: "CATALOG_GRID", powerup: null, description: "Automated braking sequences landing instruments on alien terrain." },
  { id: "spc-5", year: 2030, name: "Lunar Relay Array", category: "Space", siteModule: "ARCHIVE_FOOTER", powerup: "MULTI", description: "Surface beacons linking polar outposts with mission control." },
];