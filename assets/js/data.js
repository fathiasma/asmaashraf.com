/* ------------------------------------------------------------------
   Site content. To add a new piece of work, copy one line and change it.
   cat: brand | impact | character | social
   isClient: true  → shows a "Client" badge and appears under the Client work filter
   ------------------------------------------------------------------ */
window.SITE_DATA = {
  work: [
    { v: 'hh-halal-beginning', w: 720, h: 1280, title: 'A Haram Relationship, A Halal Beginning', client: 'Halal Hearts LK', cat: 'social', isClient: true },
    { v: 'hh-always-on-phone', w: 720, h: 1280, title: 'Husband Always on the Phone', client: 'Halal Hearts LK', cat: 'social', isClient: true },
    { v: 'brush-brush', w: 720, h: 1280, title: 'Tiny Good Habits, Day 01: Brushing Teeth', client: 'Squirlio', cat: 'character', isClient: true },
    { v: 'dgo-education', w: 720, h: 1280, title: 'Promo Film', client: 'D Go Education', cat: 'brand', isClient: true },
    { v: 'tpw-film', w: 1280, h: 720, title: 'Brand Film', client: 'TPW Crash Repair', cat: 'brand', isClient: true },
    { img: 'hh-marriage-stages', w: 618, h: 650, title: 'Marriage Has 6 Stages (2,287+ likes)', client: 'Halal Hearts LK', cat: 'social', isClient: true },
    { img: 'hh-brand-guide', w: 750, h: 1000,  title: 'Brand Character Kit',          client: 'Halal Hearts LK', cat: 'brand', isClient: true },
    { img: 'hh-overthinking', w: 750, h: 1000, title: 'Wife-ku Adhu Full Overthinking', client: 'Halal Hearts LK', cat: 'social', isClient: true },
    { img: 'hh-inquiries', w: 800, h: 1000,    title: 'Same Inquiries, Closer Conversations', client: 'Halal Hearts LK', cat: 'social', isClient: true },
    { img: 'hh-chat', w: 750, h: 1000,         title: 'Late Aaguma?',                  client: 'Halal Hearts LK', cat: 'social', isClient: true },
    { img: 'bite-burger', w: 800, h: 1000,      title: 'Nalla Saapadu, Nalla Mood',           client: 'Food brand concept',    cat: 'brand' },
    { img: 'drought', w: 1000, h: 1000,          title: 'Drought Starts at Home',     client: 'Climate awareness',     cat: 'impact' },
    { img: 'frogs-market', w: 747, h: 1000,     title: 'Market Day',                 client: 'The Shadow We Carry',   cat: 'character' },
    { img: 'deleted-post', w: 800, h: 1000,     title: 'I Deleted My LinkedIn Post', client: 'Personal brand',        cat: 'social' },
    { img: 'food-brand', w: 800, h: 1000,       title: 'Need Your Food Brand to Stand Out?', client: 'Food brand concept',    cat: 'brand' },
    { img: 'turtle', w: 1000, h: 1000,           title: 'Filling My Home With Plastic', client: 'Ocean awareness',     cat: 'impact' },
    { img: 'buzzy-momo', w: 708, h: 1000,       title: 'Buzzy & Momo',               client: 'Kids storybook',        cat: 'character' },
    { img: 'whole-story', w: 800, h: 1000,      title: "There's a Whole Story Inside", client: 'Food brand concept',    cat: 'brand' },
    { img: 'sdg2', w: 1000, h: 1000,             title: 'SDG 2: Zero Hunger',         client: 'UN SDGs',               cat: 'impact' },
    { img: 'cheat-sheet', w: 800, h: 1000,      title: 'The Content Cheat Sheet',    client: 'LinkedIn carousel',     cat: 'social' },
    { img: 'cluckin', w: 1000, h: 1000,          title: 'Good Food. Crazy Name.',     client: "Cluckin' Nuts",         cat: 'brand' },
    { img: 'grandma', w: 747, h: 1000,          title: 'Happy Sunday',               client: 'Character study',       cat: 'character' },
    { img: 'think-act', w: 800, h: 1000,        title: 'No Time to Think. Just Act.', client: 'ArtfulHarvest',        cat: 'impact' },
    { img: 'tea-live', w: 750, h: 1000,         title: 'Brewing Positivity',         client: 'Tea Live',              cat: 'brand' },
    { img: 'stopped-selling', w: 747, h: 1000,  title: 'We Started Telling Stories', client: 'Brand storytelling',    cat: 'social' },
    { img: 'rooted', w: 800, h: 1000,           title: 'Rooted in Tradition',        client: 'ArtfulHarvest',         cat: 'impact' },
    { img: 'octopus', w: 800, h: 1000,          title: 'Did Humans Move Here Too?',  client: 'Ocean awareness',       cat: 'character' },
    { img: 'uclean', w: 800, h: 1000,           title: 'Become a Franchise Owner',   client: 'UClean',                cat: 'brand' },
    { img: 'penguin', w: 1000, h: 1000,          title: "Penguin's Starving",         client: 'Climate infographic',   cat: 'impact' },
    { img: 'bitey', w: 671, h: 799,            title: 'Bitey — Mascot Sheet',       client: 'Mascot concept',            cat: 'character' },
    { img: 'ethical', w: 1000, h: 1000,          title: 'Ethical. Cruelty-free.',     client: 'Instagram carousel',    cat: 'social' },
    { img: 'sri-lanka-hopper', w: 800, h: 1000, title: 'Sri Lanka in Every Bite',    client: 'Food campaign',         cat: 'brand' },
    { img: 'fire-woman', w: 672, h: 1000,       title: 'Keeper of the Flame',        client: 'Awareness artwork',     cat: 'impact' },
    { img: 'frogs-porch', w: 747, h: 1000,      title: 'Golden Hour',                client: 'The Shadow We Carry',   cat: 'character' },
    { img: 'lenovo', w: 800, h: 1000,           title: 'Smart, Sleek, Keep Up',      client: 'Tech promo concept',    cat: 'brand' },
    { img: 'trash', w: 1000, h: 1000,            title: 'Where Does My Trash Go?',    client: 'Waste awareness',       cat: 'impact' },
    { img: 'monkey', w: 747, h: 1000,           title: 'We Have Bananas… But No Story', client: 'Brand storytelling', cat: 'social' },
    { img: 'waste-suit', w: 666, h: 1000,       title: 'Urban Waste Suit',           client: 'AI fashion',            cat: 'impact' },
    { img: 'nasi-lemak', w: 800, h: 1000,       title: 'Nasi Lemak',                 client: 'Food campaign',         cat: 'brand' },
    { img: 'reading-couple', w: 1000, h: 1000,   title: 'Chapters Together',          client: 'Character study',       cat: 'character' },
    { img: 'dress', w: 666, h: 1000,            title: 'Recycled Couture',           client: 'AI fashion',            cat: 'impact' },
    { img: 'planning', w: 750, h: 1000,         title: 'Behind Every Animation',     client: 'Instagram carousel',    cat: 'social' },
    { img: 'crunch-time', w: 1000, h: 1000,      title: 'Crunch Time',                client: "Cluckin' Nuts",         cat: 'brand' },
    { img: 'roots-face', w: 1000, h: 1000,       title: 'Fragments of Home',          client: 'Digital art',           cat: 'impact' },
    { img: 'friends', w: 982, h: 888,          title: 'Best Friends',               client: 'Character design',      cat: 'character' },
    { img: 'crows', w: 800, h: 1000,            title: 'Where Do Humans Put Things?', client: 'Waste awareness',      cat: 'character' }
  ],

  /* Substack — latest posts (update when you publish; covers in assets/img/) */
  substack: 'https://asmaashraf568.substack.com',
  posts: [
    { img: 'post-1', date: '2026-12-04', title: 'How to Create Cinematic POV Videos Using AI (+ Free Prompts)', url: 'https://asmaashraf568.substack.com/p/how-to-create-cinematic-pov-videos' },
    { img: 'post-2', date: '2026-11-25', title: "7 Free Websites Every Creative Should Know (That I Wish I'd Found Earlier)", url: 'https://asmaashraf568.substack.com/p/7-free-websites-every-creative-should' },
    { img: 'post-3', date: '2026-11-22', title: 'How to Make a Video Using ChatGPT Codex (Step-by-Step Guide with Prompts)', url: 'https://asmaashraf568.substack.com/p/how-to-make-a-video-using-chatgpt' },
    { img: 'post-4', date: '2026-10-31', title: 'How I Made a Motion Graphic Video with ChatGPT, Manus AI and Codex', url: 'https://asmaashraf568.substack.com/p/how-i-made-a-motion-graphic-video' },
    { img: 'post-5', date: '2026-10-25', title: '5 AI Skills to Learn Now: Your Job Is Changing. Are You Ready?', url: 'https://asmaashraf568.substack.com/p/5-ai-skills-to-learn-now-your-job' },
    { img: 'post-6', date: '2026-10-20', title: '100 Slash-Command Prompts for Businesspeople (And How to Use Them)', url: 'https://asmaashraf568.substack.com/p/100-slash-command-prompts-for-businesspeople' }
  ],

  /* Landscape AI films (pinned horizontal scroll) */
  films: [
    { v: 'hh-halal-beginning', title: 'A Haram Relationship, A Halal Beginning', meta: 'Client film · Halal Hearts LK · 2:02', portrait: true },
    { v: 'hh-always-on-phone', title: 'Husband Always on the Phone', meta: 'Client film · Halal Hearts LK · 1:30', portrait: true },
    { v: 'shadow-we-carry',    title: 'The Shadow We Carry',      meta: 'AI short film · 1:11' },
    { v: 'bean-to-bar',        title: 'The Bean To Bar',          meta: 'Animated story · 0:57' },
    { v: 'crepe-runner',       title: 'Crepe Runner',             meta: 'Brand ad film · 1:02' },
    { v: 'adrift',             title: 'ADRIFT — The Last Migration', meta: 'Climate film · 0:41', portrait: true },
    { v: 'squirlio-adventure', title: 'Squirlio — Best Friends',  meta: 'Mascot story · 0:40', portrait: true },
    { v: 'brush-brush',        title: 'Squirlio — Brush Brush',   meta: 'Client film · Squirlio · 1:23', portrait: true },
    { v: 'forest-bakery',      title: 'The Forest Bakery',        meta: 'Animated story · 0:46', portrait: true },
    { v: 'arlos-home',         title: "Arlo's Home",              meta: 'Animated story · 0:51', portrait: true }
  ],

  /* Vertical reels */
  reels: [
    { v: 'dotti-ep01-airport-chai',  title: 'Dotti Explains — Ep 01: Airport Chai',  meta: 'Explainer series' },
    { v: 'dotti-ep02-shrinkflation', title: 'Dotti Explains — Ep 02: Shrinkflation', meta: 'Explainer series' },
    { v: 'dotti-ep03-decoy',         title: 'Dotti Explains — Ep 03: The Decoy',     meta: 'Explainer series' },
    { v: 'income-streams',           title: 'Income Streams',                         meta: 'Animated explainer' },
    { v: 'mind-your-own-business',   title: 'Mind Your Own Business',                 meta: 'Relatable reel' },
    { v: 'four-years',               title: '4 Years of Learning, 0 Experience',      meta: 'Relatable reel' },
    { v: 'oorubalai-people',         title: 'Types of Oorubalai People',              meta: 'Comedy reel' },
    { v: 'lotus-pond',               title: 'Lotus Pond',                             meta: 'Ambient AI film' }
  ]
};
