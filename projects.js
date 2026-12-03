/*
  PROJECTS — edit this list to add, remove or reorder work on the site.
  Each project:
    brand, ip          : the two names shown as "Brand × IP"
    category           : "film" | "gaming" | "streaming" | "licensing"  (drives the filter buttons)
    summary            : one-line description shown in the case study
    tags               : short scope labels shown in the case study
    images             : paths under assets/ (the first one is the cover)
    video     (opt.)   : path to an mp4, plays in the carousel/grid on hover and in the case study
    cover     (opt.)   : a different image for the grid card
    highlight (opt.)   : true = also shown in the Our Work carousel
    carouselVideo (opt.): false = show the first image in the carousel instead of the video
    results   (opt.)   : campaign numbers shown in the case study, e.g.
                         results: [{ value: "12M", label: "Video views" }, { value: "6", label: "Markets" }]
                         Leave it out and the case study shows "Results available on request".
*/
window.PROJECTS = [
  {
    brand: "realme", ip: "Spider-Man: Far From Home",
    highlight: true,   // shown in the Our Work carousel
    category: "film",
    summary: "A Spider-Man: Far From Home edition of the realme smartphone, with a custom superhero theme and cinematic launch film.",
    tags: ["Film tie-in", "Product integration", "Launch film"],
    images: ["assets/work/realme-spiderman.webp", "assets/video/realme-superhero.webp"],
    video: "assets/video/realme-superhero.mp4",
    carouselVideo: false,   // the film opens on a logo card, so the carousel shows the Spider-Man still instead
    featured: true
  },
  {
    brand: "Roborock", ip: "The Garfield Movie",
    highlight: true,   // shown in the Our Work carousel
    category: "film",
    summary: "A campaign film and product placement putting Roborock's robot vacuum into the world of The Garfield Movie, cleaning up after Garfield and Odie.",
    tags: ["Film partnership", "Product placement", "Campaign film"],
    images: ["assets/video/roborock-garfield.webp", "assets/work/roborock-garfield-3.webp", "assets/work/roborock-garfield-2.webp", "assets/work/roborock-garfield-endcard.webp"],
    video: "assets/video/roborock-garfield.mp4",
    cover: "assets/work/roborock-garfield-2.webp"   // optional: different image for the grid card
  },
  {
    brand: "Heinemann", ip: "Monopoly",
    highlight: true,   // shown in the Our Work carousel
    category: "licensing",
    summary: "Sweet Dreams by Heinemann reimagined around the Monopoly board, with a travel-themed edition and campaign film.",
    tags: ["Licensing", "Product creation", "Campaign film"],
    images: ["assets/work/heinemann-monopoly.webp", "assets/work/monopoly-poster.webp"],
    video: "assets/video/heinemann-monopoly.mp4",
    featured: true
  },
  {
    brand: "Anker", ip: "Transformers",
    highlight: true,   // shown in the Our Work carousel
    category: "film",
    summary: "A Transformers-themed Anker product and launch campaign built around the film release.",
    tags: ["Film tie-in", "Product integration", "Launch campaign"],
    images: ["assets/work/anker-transformers-2.webp", "assets/work/anker-transformers.webp"]
  },
  {
    brand: "TUMI", ip: "Bullet Train",
    highlight: true,   // shown in the Our Work carousel
    category: "film",
    summary: "A TUMI partnership with Sony Pictures' Bullet Train, carried through co-branded creative.",
    tags: ["Film partnership", "Co-branded creative"],
    images: ["assets/work/tumi-bullet-train.webp"]
  },
  {
    brand: "Onitsuka Tiger", ip: "Cinderella",
    highlight: true,   // shown in the Our Work carousel
    category: "film",
    summary: "Onitsuka Tiger stepped into the world of Cinderella with a co-branded campaign.",
    tags: ["Film partnership", "Fashion", "Co-branded creative"],
    images: ["assets/work/onitsuka-cinderella.webp"]
  },
  {
    brand: "MSI", ip: "Venom",
    category: "film",
    summary: "MSI gaming hardware paired with Venom, with a free Venom gift box with purchase.",
    tags: ["Film tie-in", "Gift with purchase", "Retail"],
    images: ["assets/work/msi-venom.webp"]
  },
  {
    brand: "ZOTAC GAMING", ip: "Spider-Man: Across the Spider-Verse",
    category: "film",
    summary: "ZOTAC GAMING teamed up with Spider-Man: Across the Spider-Verse to 'Power the hero in you'.",
    tags: ["Film tie-in", "Gaming hardware", "Campaign"],
    images: ["assets/work/zotac-spiderverse.webp"]
  },
  {
    brand: "Lenovo", ip: "Madame Web",
    category: "film",
    summary: "Lenovo Legion and Yoga laptops showcased alongside Madame Web.",
    tags: ["Film tie-in", "Product placement", "Campaign"],
    images: ["assets/work/lenovo-madameweb.webp"]
  },
  {
    brand: "Dunkin'", ip: "Spider-Man: Far From Home",
    category: "film",
    summary: "Limited-edition Spider-Man: Far From Home donut boxes for Dunkin'.",
    tags: ["Film tie-in", "Packaging", "In-store"],
    images: ["assets/work/dunkin-spiderman.webp"]
  },
  {
    brand: "Vitakraft", ip: "DC League of Super-Pets",
    highlight: true,   // shown in the Our Work carousel
    category: "film",
    summary: "An on-pack promotion giving pet owners the chance to win movie tickets to DC League of Super-Pets.",
    tags: ["Film tie-in", "On-pack promotion", "In-trade"],
    images: ["assets/work/vitakraft-superpets.webp"]
  },
  {
    brand: "5-hour Energy", ip: "Venom & Spider-Verse",
    category: "film",
    summary: "Limited-edition 5-hour Energy packs and campaigns tied to the Venom and Spider-Verse films.",
    tags: ["Film tie-in", "Limited-edition packs", "Retail"],
    images: ["assets/work/5hour-spiderverse.webp", "assets/work/5hour-venom.webp"]
  },
  {
    brand: "Tic Tac", ip: "Mobile Legends: Bang Bang",
    highlight: true,   // shown in the Our Work carousel
    category: "gaming",
    summary: "A Tic Tac promotion where purchases unlocked in-game Diamonds, skins and heroes for Mobile Legends players.",
    tags: ["Gaming", "Sales mechanic", "In-game rewards"],
    images: ["assets/work/tictac-mlbb-2.webp", "assets/work/tictac-mlbb.webp"]
  },
  {
    brand: "Bridgestone", ip: "Race to the Top",
    category: "gaming",
    summary: "Bridgestone brought into gaming with a custom controller, in-game racing suits and a 'Race to the Top' activation.",
    tags: ["Gaming", "In-game integration", "Merchandise"],
    images: ["assets/work/bridgestone-race.webp", "assets/work/bridgestone-controller.webp", "assets/work/bridgestone-suits.webp"]
  }
];

/*
  PRODUCTS — the "Products & activations" gallery.
  project: the brand name of the project it opens (must match a PROJECTS brand)
*/
window.PRODUCTS = [
  { img: "assets/work/5hour-venom.webp", label: "Venom special-edition shot", project: "5-hour Energy" },
  { img: "assets/work/bridgestone-suits.webp", label: "Bridgestone in-game racing suits", project: "Bridgestone", fill: true },
  { img: "assets/work/anker-transformers.webp", label: "Nebula × Transformers projector", project: "Anker", fill: true },
  { img: "assets/work/dunkin-spiderman.webp", label: "Spider-Man donut boxes", project: "Dunkin'" },
  { img: "assets/work/bridgestone-controller.webp", label: "Bridgestone custom controller", project: "Bridgestone", fill: true },
  { img: "assets/work/5hour-spiderverse.webp", label: "Across the Spider-Verse campaign", project: "5-hour Energy", wide: true }
];

/*
  PARTNER_GROUPS — the partner logo section, one row per group, in this order.
  Logo files live in assets/logos/<name>.png
*/
window.PARTNER_GROUPS = [
  { name: "Film & Entertainment", logos: ["sony-pictures", "universal", "warner-bros", "prime-video", "hasbro"] },
  { name: "Gaming", logos: ["xbox-game-studios", "hoyoverse", "rog", "hyperx", "msi", "zotac", "aoc"] },
  { name: "Consumer Tech", logos: ["lenovo", "acer", "honor", "oppo", "realme", "anker"] },
  { name: "Lifestyle & Travel", logos: ["tumi", "onitsuka-tiger", "traveloka", "klook"] },
  { name: "Automotive & Energy", logos: ["lexus", "bridgestone", "chevron", "caltex"] },
  { name: "FMCG: Food, Beverage & Personal Care", logos: ["heinemann", "tictac", "mentos", "oreo", "mms", "hershey", "alpenliebe", "chupa-chups", "haagen-dazs", "baskin-robbins", "dunkin", "pizza-hut", "5-hour-energy", "lynx", "lux", "gillette"] }
];

/*
  PARTNER_LINKS — where each partner logo goes when clicked (opens in a new tab).
  Change a URL here to point a logo somewhere else; remove a line to make that logo unclickable.
*/
window.PARTNER_LINKS = {
  "sony-pictures": "https://www.sonypictures.com/",
  "universal": "https://www.universalpictures.com/",
  "warner-bros": "https://www.warnerbros.com/",
  "prime-video": "https://www.primevideo.com/",
  "hasbro": "https://corporate.hasbro.com/",
  "xbox-game-studios": "https://www.xbox.com/",
  "hoyoverse": "https://www.hoyoverse.com/",
  "rog": "https://rog.asus.com/",
  "hyperx": "https://www.hyperx.com/",
  "msi": "https://www.msi.com/",
  "zotac": "https://www.zotac.com/",
  "aoc": "https://www.aoc.com/",
  "lenovo": "https://www.lenovo.com/",
  "acer": "https://www.acer.com/",
  "honor": "https://www.honor.com/",
  "oppo": "https://www.oppo.com/",
  "realme": "https://www.realme.com/",
  "anker": "https://www.anker.com/",
  "tumi": "https://www.tumi.com/",
  "onitsuka-tiger": "https://www.onitsukatiger.com/",
  "traveloka": "https://www.traveloka.com/",
  "klook": "https://www.klook.com/",
  "lexus": "https://www.lexus.com/",
  "bridgestone": "https://www.bridgestone.com/",
  "chevron": "https://www.chevron.com/",
  "caltex": "https://www.caltex.com/",
  "heinemann": "https://www.gebr-heinemann.de/en/",
  "tictac": "https://www.tictac.com/",
  "mentos": "https://www.mentos.com/",
  "oreo": "https://www.oreo.com/",
  "mms": "https://www.mms.com/",
  "hershey": "https://www.thehersheycompany.com/",
  "alpenliebe": "https://www.perfettivanmelle.com/",
  "chupa-chups": "https://www.chupachups.com/",
  "haagen-dazs": "https://www.haagendazs.us/",
  "baskin-robbins": "https://www.baskinrobbins.com/",
  "dunkin": "https://www.dunkindonuts.com/",
  "pizza-hut": "https://www.pizzahut.com/",
  "5-hour-energy": "https://5hourenergy.com/",
  "lynx": "https://www.lynxformen.com/",
  "lux": "https://www.lux.com/",
  "gillette": "https://gillette.com/"
};

/*
  SITE — switches for features that need an account. Leave a value empty to keep it off.
    formEndpoint : a Formspree form URL (https://formspree.io/f/xxxxxxx). When set, the contact form
                   sends straight to the inbox; when empty, it opens the visitor's email app instead.
    goatcounter  : your GoatCounter code (the "xxx" in xxx.goatcounter.com) for privacy-friendly visit stats,
                   section time and click events (see ANALYTICS.md).
*/
window.SITE = {
  /* EmailJS (free, 200 emails/month): sends the team a "new enquiry" email and the visitor a branded
     confirmation. Fill these four in from your EmailJS dashboard (see emails/EMAIL-SETUP.md). */
  emailjs: {
    publicKey: "",          // Account → API keys → Public key
    serviceId: "",          // Email Services → your Gmail service ID
    notifyTemplate: "",     // template ID for emails/enquiry-notification.html (to the team)
    confirmTemplate: ""     // template ID for emails/enquiry-confirmation.html (to the visitor)
  },
  formEndpoint: "",
  clarity: "",              // Microsoft Clarity project ID (heatmaps + session replays), see ANALYTICS.md
  goatcounter: ""
};

/*
  TESTIMONIALS — quotes from partner brands. The section stays hidden until at least one is added.
  { quote: "…", name: "Jane Tan", role: "Marketing Director", company: "Brand" }
*/
window.TESTIMONIALS = [];

/*
  SLATE — the "On the slate" cards in the launch band: kinds of upcoming releases brands can still join.
  Keep titles generic on a public site; the real list is shared under NDA.
*/
window.SLATE = [
  { when: "2027", kind: "Tentpole film", note: "Superhero & animated summer releases" },
  { when: "2027", kind: "Game launch", note: "AAA & mobile titles with in-game integration" },
  { when: "Ongoing", kind: "Streaming series", note: "Returning seasons on global platforms" },
  { when: "Ongoing", kind: "Classic brands", note: "Toys, games & characters for licensing" }
];
