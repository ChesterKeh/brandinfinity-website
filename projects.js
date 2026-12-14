/*
  SITE CONTENT: everything the editor at /admin can change.
  The easiest way to edit is the editor itself (https://<site>/admin/). If you edit by hand, keep it valid JSON
  between the DATA markers: double quotes, no trailing commas.

  Projects:  brand, ip, category ("film" | "gaming" | "streaming" | "licensing"), summary, tags, images (first = cover),
             video (optional mp4), cover (optional grid image), highlight (true = in the Our Work carousel),
             carouselVideo (false = carousel shows the first image), results ([{ value, label }]).
  settings:  emailjs / formEndpoint / goatcounter / clarity switches (see EMAIL-SETUP.md and ANALYTICS.md).
*/
window.SITE_DATA = /*DATA-START*/{
  "version": 1,
  "sections": [
    {
      "id": "hero",
      "visible": true
    },
    {
      "id": "ip-strip",
      "visible": true
    },
    {
      "id": "work",
      "visible": true
    },
    {
      "id": "products",
      "visible": true
    },
    {
      "id": "about",
      "visible": true
    },
    {
      "id": "services",
      "visible": true
    },
    {
      "id": "partners",
      "visible": true
    },
    {
      "id": "quotes",
      "visible": true
    },
    {
      "id": "finder",
      "visible": true
    },
    {
      "id": "launch",
      "visible": true
    },
    {
      "id": "contact",
      "visible": true
    }
  ],
  "text": {},
  "contact": {
    "email": "connect@brandinfinity.sg",
    "linkedin": "https://www.linkedin.com/company/brand-infinity/",
    "address": [
      "Brand Infinity Pte Ltd",
      "68 Circular Road #02-01",
      "049422, Singapore"
    ]
  },
  "hero": [
    {
      "key": "film",
      "type": "video",
      "src": "assets/video/roborock-garfield.mp4",
      "poster": "assets/video/roborock-garfield.webp",
      "caption": "Roborock × The Garfield Movie"
    },
    {
      "key": "licensing",
      "type": "video",
      "src": "assets/video/heinemann-monopoly.mp4",
      "poster": "assets/video/heinemann-monopoly.webp",
      "caption": "Heinemann × Monopoly"
    },
    {
      "key": "gaming",
      "type": "image",
      "src": "assets/work/zotac-spiderverse.webp",
      "poster": "",
      "caption": "ZOTAC GAMING × Spider-Verse"
    },
    {
      "key": "streaming",
      "type": "video",
      "src": "assets/video/realme-superhero.mp4",
      "poster": "assets/video/realme-superhero.webp",
      "caption": "realme × Spider-Man: Far From Home"
    }
  ],
  "trusted": [
    {
      "name": "Sony Pictures",
      "img": "assets/logos/sony-pictures.png",
      "url": "https://www.sonypictures.com/"
    },
    {
      "name": "Universal",
      "img": "assets/logos/universal.png",
      "url": "https://www.universalpictures.com/"
    },
    {
      "name": "Warner Bros.",
      "img": "assets/logos/warner-bros.png",
      "url": "https://www.warnerbros.com/"
    },
    {
      "name": "Prime Video",
      "img": "assets/logos/prime-video.png",
      "url": "https://www.primevideo.com/"
    },
    {
      "name": "Hasbro",
      "img": "assets/logos/hasbro.png",
      "url": "https://corporate.hasbro.com/"
    }
  ],
  "ticker": [
    "Garfield",
    "Spider-Man",
    "Transformers",
    "Monopoly",
    "Venom",
    "Cinderella",
    "Bullet Train",
    "DC Super-Pets",
    "Mobile Legends",
    "Madame Web",
    "Spider-Verse"
  ],
  "services": [
    {
      "img": "assets/work/realme-spiderman.webp",
      "position": "35% 50%",
      "project": "realme-spider-man-far-from-home",
      "linkLabel": "realme × Spider-Man"
    },
    {
      "img": "assets/work/onitsuka-cinderella.webp",
      "position": "50% 30%",
      "project": "onitsuka-tiger-cinderella",
      "linkLabel": "Onitsuka Tiger × Cinderella"
    },
    {
      "img": "assets/work/heinemann-monopoly.webp",
      "position": "60% 50%",
      "project": "heinemann-monopoly",
      "linkLabel": "Heinemann × Monopoly"
    },
    {
      "img": "assets/work/tictac-mlbb-2.webp",
      "position": "50% 40%",
      "project": "tic-tac-mobile-legends-bang-bang",
      "linkLabel": "Tic Tac × Mobile Legends"
    }
  ],
  "backgrounds": {
    "whyBg": "assets/work/5hour-spiderverse.webp",
    "contactBg": "assets/work/lenovo-madameweb.webp"
  },
  "projects": [
    {
      "brand": "realme",
      "ip": "Spider-Man: Far From Home",
      "highlight": true,
      "category": "film",
      "summary": "A Spider-Man: Far From Home edition of the realme smartphone, with a custom superhero theme and cinematic launch film.",
      "tags": [
        "Film tie-in",
        "Product integration",
        "Launch film"
      ],
      "images": [
        "assets/work/realme-spiderman.webp",
        "assets/video/realme-superhero.webp"
      ],
      "video": "assets/video/realme-superhero.mp4",
      "carouselVideo": false,
      "featured": true,
      "industry": "tech",
      "audience": [
        "genz",
        "young"
      ]
    },
    {
      "brand": "Roborock",
      "ip": "The Garfield Movie",
      "highlight": true,
      "category": "film",
      "summary": "A campaign film and product placement putting Roborock's robot vacuum into the world of The Garfield Movie, cleaning up after Garfield and Odie.",
      "tags": [
        "Film partnership",
        "Product placement",
        "Campaign film"
      ],
      "images": [
        "assets/video/roborock-garfield.webp",
        "assets/work/roborock-garfield-3.webp",
        "assets/work/roborock-garfield-2.webp",
        "assets/work/roborock-garfield-endcard.webp"
      ],
      "video": "assets/video/roborock-garfield.mp4",
      "cover": "assets/work/roborock-garfield-2.webp",
      "industry": "tech",
      "audience": [
        "family"
      ]
    },
    {
      "brand": "Heinemann",
      "ip": "Monopoly",
      "highlight": true,
      "category": "licensing",
      "summary": "Sweet Dreams by Heinemann reimagined around the Monopoly board, with a travel-themed edition and campaign film.",
      "tags": [
        "Licensing",
        "Product creation",
        "Campaign film"
      ],
      "images": [
        "assets/work/heinemann-monopoly.webp",
        "assets/work/monopoly-poster.webp"
      ],
      "video": "assets/video/heinemann-monopoly.mp4",
      "featured": true,
      "industry": "retail",
      "audience": [
        "family",
        "mass"
      ]
    },
    {
      "brand": "Anker",
      "ip": "Transformers",
      "highlight": true,
      "category": "film",
      "summary": "A Transformers-themed Anker product and launch campaign built around the film release.",
      "tags": [
        "Film tie-in",
        "Product integration",
        "Launch campaign"
      ],
      "images": [
        "assets/work/anker-transformers-2.webp",
        "assets/work/anker-transformers.webp"
      ],
      "industry": "tech",
      "audience": [
        "gamers",
        "genz"
      ]
    },
    {
      "brand": "TUMI",
      "ip": "Bullet Train",
      "highlight": true,
      "category": "film",
      "summary": "A TUMI partnership with Sony Pictures' Bullet Train, carried through co-branded creative.",
      "tags": [
        "Film partnership",
        "Co-branded creative"
      ],
      "images": [
        "assets/work/tumi-bullet-train.webp"
      ],
      "industry": "lifestyle",
      "audience": [
        "young"
      ]
    },
    {
      "brand": "Onitsuka Tiger",
      "ip": "Cinderella",
      "highlight": true,
      "category": "film",
      "summary": "Onitsuka Tiger stepped into the world of Cinderella with a co-branded campaign.",
      "tags": [
        "Film partnership",
        "Fashion",
        "Co-branded creative"
      ],
      "images": [
        "assets/work/onitsuka-cinderella.webp"
      ],
      "industry": "lifestyle",
      "audience": [
        "young",
        "genz"
      ]
    },
    {
      "brand": "MSI",
      "ip": "Venom",
      "category": "film",
      "summary": "MSI gaming hardware paired with Venom, with a free Venom gift box with purchase.",
      "tags": [
        "Film tie-in",
        "Gift with purchase",
        "Retail"
      ],
      "images": [
        "assets/work/msi-venom.webp"
      ],
      "industry": "tech",
      "audience": [
        "gamers"
      ]
    },
    {
      "brand": "ZOTAC GAMING",
      "ip": "Spider-Man: Across the Spider-Verse",
      "category": "film",
      "summary": "ZOTAC GAMING teamed up with Spider-Man: Across the Spider-Verse to 'Power the hero in you'.",
      "tags": [
        "Film tie-in",
        "Gaming hardware",
        "Campaign"
      ],
      "images": [
        "assets/work/zotac-spiderverse.webp"
      ],
      "industry": "tech",
      "audience": [
        "gamers",
        "genz"
      ]
    },
    {
      "brand": "Lenovo",
      "ip": "Madame Web",
      "category": "film",
      "summary": "Lenovo Legion and Yoga laptops showcased alongside Madame Web.",
      "tags": [
        "Film tie-in",
        "Product placement",
        "Campaign"
      ],
      "images": [
        "assets/work/lenovo-madameweb.webp"
      ],
      "industry": "tech",
      "audience": [
        "young"
      ]
    },
    {
      "brand": "Dunkin'",
      "ip": "Spider-Man: Far From Home",
      "category": "film",
      "summary": "Limited-edition Spider-Man: Far From Home donut boxes for Dunkin'.",
      "tags": [
        "Film tie-in",
        "Packaging",
        "In-store"
      ],
      "images": [
        "assets/work/dunkin-spiderman.webp"
      ],
      "industry": "food",
      "audience": [
        "family",
        "genz"
      ]
    },
    {
      "brand": "Vitakraft",
      "ip": "DC League of Super-Pets",
      "highlight": true,
      "category": "film",
      "summary": "An on-pack promotion giving pet owners the chance to win movie tickets to DC League of Super-Pets.",
      "tags": [
        "Film tie-in",
        "On-pack promotion",
        "In-trade"
      ],
      "images": [
        "assets/work/vitakraft-superpets.webp"
      ],
      "industry": "food",
      "audience": [
        "family"
      ]
    },
    {
      "brand": "5-hour Energy",
      "ip": "Venom & Spider-Verse",
      "category": "film",
      "summary": "Limited-edition 5-hour Energy packs and campaigns tied to the Venom and Spider-Verse films.",
      "tags": [
        "Film tie-in",
        "Limited-edition packs",
        "Retail"
      ],
      "images": [
        "assets/work/5hour-spiderverse.webp",
        "assets/work/5hour-venom.webp"
      ],
      "industry": "food",
      "audience": [
        "genz",
        "young"
      ]
    },
    {
      "brand": "Tic Tac",
      "ip": "Mobile Legends: Bang Bang",
      "highlight": true,
      "category": "gaming",
      "summary": "A Tic Tac promotion where purchases unlocked in-game Diamonds, skins and heroes for Mobile Legends players.",
      "tags": [
        "Gaming",
        "Sales mechanic",
        "In-game rewards"
      ],
      "images": [
        "assets/work/tictac-mlbb-2.webp",
        "assets/work/tictac-mlbb.webp"
      ],
      "industry": "food",
      "audience": [
        "genz",
        "gamers"
      ]
    },
    {
      "brand": "Bridgestone",
      "ip": "Race to the Top",
      "category": "gaming",
      "summary": "Bridgestone brought into gaming with a custom controller, in-game racing suits and a 'Race to the Top' activation.",
      "tags": [
        "Gaming",
        "In-game integration",
        "Merchandise"
      ],
      "images": [
        "assets/work/bridgestone-race.webp",
        "assets/work/bridgestone-controller.webp",
        "assets/work/bridgestone-suits.webp"
      ],
      "industry": "auto",
      "audience": [
        "gamers",
        "young"
      ]
    }
  ],
  "products": [
    {
      "img": "assets/work/5hour-venom.webp",
      "label": "Venom special-edition shot",
      "project": "5-hour Energy"
    },
    {
      "img": "assets/work/bridgestone-suits.webp",
      "label": "Bridgestone in-game racing suits",
      "project": "Bridgestone",
      "fill": true
    },
    {
      "img": "assets/work/anker-transformers.webp",
      "label": "Nebula × Transformers projector",
      "project": "Anker",
      "fill": true
    },
    {
      "img": "assets/work/dunkin-spiderman.webp",
      "label": "Spider-Man donut boxes",
      "project": "Dunkin'"
    },
    {
      "img": "assets/work/bridgestone-controller.webp",
      "label": "Bridgestone custom controller",
      "project": "Bridgestone",
      "fill": true
    },
    {
      "img": "assets/work/5hour-spiderverse.webp",
      "label": "Across the Spider-Verse campaign",
      "project": "5-hour Energy",
      "wide": true
    }
  ],
  "partnerGroups": [
    {
      "name": "Film & Entertainment",
      "logos": [
        {
          "name": "Sony Pictures",
          "img": "assets/logos/sony-pictures.png",
          "url": "https://www.sonypictures.com/"
        },
        {
          "name": "Universal",
          "img": "assets/logos/universal.png",
          "url": "https://www.universalpictures.com/"
        },
        {
          "name": "Warner Bros.",
          "img": "assets/logos/warner-bros.png",
          "url": "https://www.warnerbros.com/"
        },
        {
          "name": "Prime Video",
          "img": "assets/logos/prime-video.png",
          "url": "https://www.primevideo.com/"
        },
        {
          "name": "Hasbro",
          "img": "assets/logos/hasbro.png",
          "url": "https://corporate.hasbro.com/"
        }
      ]
    },
    {
      "name": "Gaming",
      "logos": [
        {
          "name": "Xbox Game Studios",
          "img": "assets/logos/xbox-game-studios.png",
          "url": "https://www.xbox.com/"
        },
        {
          "name": "HoYoverse",
          "img": "assets/logos/hoyoverse.png",
          "url": "https://www.hoyoverse.com/"
        },
        {
          "name": "ROG",
          "img": "assets/logos/rog.png",
          "url": "https://rog.asus.com/"
        },
        {
          "name": "HyperX",
          "img": "assets/logos/hyperx.png",
          "url": "https://www.hyperx.com/"
        },
        {
          "name": "MSI",
          "img": "assets/logos/msi.png",
          "url": "https://www.msi.com/"
        },
        {
          "name": "ZOTAC",
          "img": "assets/logos/zotac.png",
          "url": "https://www.zotac.com/"
        },
        {
          "name": "AOC",
          "img": "assets/logos/aoc.png",
          "url": "https://www.aoc.com/"
        }
      ]
    },
    {
      "name": "Consumer Tech",
      "logos": [
        {
          "name": "Lenovo",
          "img": "assets/logos/lenovo.png",
          "url": "https://www.lenovo.com/"
        },
        {
          "name": "Acer",
          "img": "assets/logos/acer.png",
          "url": "https://www.acer.com/"
        },
        {
          "name": "HONOR",
          "img": "assets/logos/honor.png",
          "url": "https://www.honor.com/"
        },
        {
          "name": "OPPO",
          "img": "assets/logos/oppo.png",
          "url": "https://www.oppo.com/"
        },
        {
          "name": "realme",
          "img": "assets/logos/realme.png",
          "url": "https://www.realme.com/"
        },
        {
          "name": "Anker",
          "img": "assets/logos/anker.png",
          "url": "https://www.anker.com/"
        }
      ]
    },
    {
      "name": "Lifestyle & Travel",
      "logos": [
        {
          "name": "TUMI",
          "img": "assets/logos/tumi.png",
          "url": "https://www.tumi.com/"
        },
        {
          "name": "Onitsuka Tiger",
          "img": "assets/logos/onitsuka-tiger.png",
          "url": "https://www.onitsukatiger.com/"
        },
        {
          "name": "Traveloka",
          "img": "assets/logos/traveloka.png",
          "url": "https://www.traveloka.com/"
        },
        {
          "name": "Klook",
          "img": "assets/logos/klook.png",
          "url": "https://www.klook.com/"
        }
      ]
    },
    {
      "name": "Automotive & Energy",
      "logos": [
        {
          "name": "Lexus",
          "img": "assets/logos/lexus.png",
          "url": "https://www.lexus.com/"
        },
        {
          "name": "Bridgestone",
          "img": "assets/logos/bridgestone.png",
          "url": "https://www.bridgestone.com/"
        },
        {
          "name": "Chevron",
          "img": "assets/logos/chevron.png",
          "url": "https://www.chevron.com/"
        },
        {
          "name": "Caltex",
          "img": "assets/logos/caltex.png",
          "url": "https://www.caltex.com/"
        }
      ]
    },
    {
      "name": "FMCG: Food, Beverage & Personal Care",
      "logos": [
        {
          "name": "Heinemann",
          "img": "assets/logos/heinemann.png",
          "url": "https://www.gebr-heinemann.de/en/"
        },
        {
          "name": "Tic Tac",
          "img": "assets/logos/tictac.png",
          "url": "https://www.tictac.com/"
        },
        {
          "name": "Mentos",
          "img": "assets/logos/mentos.png",
          "url": "https://www.mentos.com/"
        },
        {
          "name": "Oreo",
          "img": "assets/logos/oreo.png",
          "url": "https://www.oreo.com/"
        },
        {
          "name": "M&M's",
          "img": "assets/logos/mms.png",
          "url": "https://www.mms.com/"
        },
        {
          "name": "Hershey's",
          "img": "assets/logos/hershey.png",
          "url": "https://www.thehersheycompany.com/"
        },
        {
          "name": "Alpenliebe",
          "img": "assets/logos/alpenliebe.png",
          "url": "https://www.perfettivanmelle.com/"
        },
        {
          "name": "Chupa Chups",
          "img": "assets/logos/chupa-chups.png",
          "url": "https://www.chupachups.com/"
        },
        {
          "name": "Häagen-Dazs",
          "img": "assets/logos/haagen-dazs.png",
          "url": "https://www.haagendazs.us/"
        },
        {
          "name": "Baskin-Robbins",
          "img": "assets/logos/baskin-robbins.png",
          "url": "https://www.baskinrobbins.com/"
        },
        {
          "name": "Dunkin'",
          "img": "assets/logos/dunkin.png",
          "url": "https://www.dunkindonuts.com/"
        },
        {
          "name": "Pizza Hut",
          "img": "assets/logos/pizza-hut.png",
          "url": "https://www.pizzahut.com/"
        },
        {
          "name": "5-hour Energy",
          "img": "assets/logos/5-hour-energy.png",
          "url": "https://5hourenergy.com/"
        },
        {
          "name": "LYNX",
          "img": "assets/logos/lynx.png",
          "url": "https://www.lynxformen.com/"
        },
        {
          "name": "LUX",
          "img": "assets/logos/lux.png",
          "url": "https://www.lux.com/"
        },
        {
          "name": "Gillette",
          "img": "assets/logos/gillette.png",
          "url": "https://gillette.com/"
        }
      ]
    }
  ],
  "slate": [
    {
      "when": "2027",
      "kind": "Tentpole film",
      "note": "Superhero & animated summer releases"
    },
    {
      "when": "2027",
      "kind": "Game launch",
      "note": "AAA & mobile titles with in-game integration"
    },
    {
      "when": "Ongoing",
      "kind": "Streaming series",
      "note": "Returning seasons on global platforms"
    },
    {
      "when": "Ongoing",
      "kind": "Classic brands",
      "note": "Toys, games & characters for licensing"
    }
  ],
  "testimonials": [],
  "settings": {
    "emailjs": {
      "publicKey": "",
      "serviceId": "",
      "notifyTemplate": "",
      "confirmTemplate": ""
    },
    "formEndpoint": "",
    "clarity": "",
    "goatcounter": "",
    "publishing": {
      "owner": "chesterkeh",
      "repo": "brandinfinity-website",
      "branch": "main"
    },
    "siteUrl": "https://chesterkeh.github.io/brandinfinity-website/",
    "booking": "",
    "whatsapp": "",
    "whatsappText": "Hi Brand Infinity, I'd like to talk about a brand partnership.",
    "sheetEndpoint": "",
    "sheetUrl": ""
  },
  "pitches": []
}/*DATA-END*/;

// Draft preview from the editor (only with ?preview=draft, only in that browser)
try {
  if (new URLSearchParams(location.search).get("preview") === "draft") {
    const draft = JSON.parse(localStorage.getItem("bi-cms-draft") || "null");
    if (draft && draft.version) { window.SITE_DATA = draft; document.documentElement.dataset.preview = "draft"; }
  }
} catch (e) {}

window.PROJECTS = window.SITE_DATA.projects || [];
window.PRODUCTS = window.SITE_DATA.products || [];
window.SLATE = window.SITE_DATA.slate || [];
window.TESTIMONIALS = window.SITE_DATA.testimonials || [];
window.SITE = window.SITE_DATA.settings || {};
window.PITCHES = window.SITE_DATA.pitches || [];
