const CHARACTERS = [
  {
    id: "solveir",
    name: "Solveir",
    creator: "Creator A",
    accentColor: "#7c68ee",
    avatar: "https://placehold.co/400x400/252832/7c68ee?text=Solveir",
    tagline: "Rising star of the order—until the mask came off.",
    quote: "Even glass wings cast a shadow when the light hits right.",
    tags: ["Fantasy", "Rogue", "Vanguard"],

    contentWarning: {
      message: "This profile contains themes of betrayal, political manipulation, and mild violence.",
      warnings: ["Betrayal", "Manipulation", "Spoilers"]
    },

    audio: {
      title: "Glasswing Nocturne",
      src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
    },
    meta: {
      "Full Name": "Solveir",
      "Alias": "Painted Wing",
      "Age": "23",
      "Pronouns": "He / Him",
      "Status": "At Large"
    },
    palette: ["#141519", "#7c68ee", "#e4e6eb", "#89b4fa", "#313244"],
    tabs: [
      {
        tabId: "overview",
        tabTitle: "Overview",
        sections: [
          {
            type: "text",
            heading: "Demeanor & Personality",
            content: "Polished, observant, and disarmingly calm. His true allegiance is <span class='inline-spoiler'>still secretly tied to the underground syndicate</span> (click blurred text to reveal)."
          },
          {
            type: "stats",
            heading: "Capabilities",
            items: [
              { label: "Stealth & Deception", value: 92 },
              { label: "Swordsmanship", value: 78 },
              { label: "Arcane Affinity", value: 65 }
            ]
          }
        ]
      },
      {
        tabId: "chronicle",
        tabTitle: "Backstory",
        sections: [
          {
            type: "text",
            heading: "The Rising Star",
            content: "Celebrated across the capital as a destined champion, Solveir spent years carrying out covert tasks behind a rogue's mask."
          },
          {
            type: "text",
            heading: "The Schism",
            spoiler: "Major Act II Plot Spoilers & Betrayal Details",
            content: "When the order's leadership framed him for the archive fire, Solveir burned his insignia and fled into the lower districts."
          }
        ]
      },
      {
        tabId: "connections",
        tabTitle: "Relationships",
        sections: [
          {
            type: "relationships",
            heading: "Connected Characters",
            items: [
              {
                linkId: "lyra-vane",
                name: "Lyra Vane",
                tag: "Gear Supplier / Reluctant Ally",
                avatar: "https://placehold.co/150x150/282c34/e06c75?text=Lyra",
                description: "Click this card to jump directly to Lyra's profile. She maintains Solveir's custom mask and gadgets."
              },
              {
                name: "Cardinal Ezekiah",
                tag: "Former Patron",
                avatar: "https://placehold.co/150x150/141519/9aa0b0?text=Ezekiah",
                description: "An NPC without a full profile page yet, so this card stays non-clickable."
              }
            ]
          }
        ]
      }
    ]
  },

  {
    id: "lyra-vane",
    name: "Lyra Vane",
    creator: "Creator B",
    accentColor: "#e06c75",
    avatar: "https://placehold.co/400x400/282c34/e06c75?text=Lyra",
    tagline: "Clockwork engineer with zero regard for safety protocols.",
    quote: "If it sparks, that just means the capacitor is awake.",
    tags: ["Steampunk", "Inventor", "Chaos"],
    audio: {
      title: "Brass & Steam",
      src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
    },
    meta: {
      "Full Name": "Lyra Vane",
      "Age": "27",
      "Pronouns": "She / Her",
      "Occupation": "Aether Mechanic"
    },
    palette: ["#282c34", "#e06c75", "#e5c07b", "#98c379", "#abb2bf"],
    tabs: [
      {
        tabId: "bio",
        tabTitle: "Profile",
        sections: [
          {
            type: "text",
            heading: "About Lyra",
            content: "An eccentric inventor who trades custom prosthetics and volatile gadgets out of a converted bell tower."
          },
          {
            type: "relationships",
            heading: "Clients & Friends",
            items: [
              {
                linkId: "solveir",
                name: "Solveir",
                tag: "Best Paying Customer",
                avatar: "https://placehold.co/150x150/252832/7c68ee?text=Solveir",
                description: "Never asks questions about where the parts come from, and always pays in gold."
              }
            ]
          },
          {
            type: "gallery",
            heading: "Artwork & References",
            images: [
              {
                src: "https://placehold.co/600x600/282c34/e06c75?text=Ref+Sheet",
                credit: "Creator B",
                caption: "Official Workshop Outfit Reference"
              },
              {
                src: "https://placehold.co/600x600/282c34/e5c07b?text=Gauntlet+Blueprint",
                credit: "Creator B",
                caption: "Arc-Welder Gauntlet Schematic"
              }
            ]
          }
        ]
      }
    ]
  }
];