/**
 * ============================================================================
 * COACH GANESH — SITE CONFIGURATION
 * ============================================================================
 * Edit ONLY this file to update contact links, branding, or connect Ganesh's
 * live Google Sheet (Apps Script Web App URL).
 *
 * Once `appsScriptUrl` is filled in, Ganesh updates Schedule & Plans directly
 * from the Google Sheets app on his phone — no code changes ever needed!
 */

window.SITE_CONFIG = {
  brand: {
    name: "GANESH",
    subName: "RUN & BOX",
    tagline: "Roadwork. Padwork. Discipline.",
    city: "Chennai",
    coordinates: "13.0827° N, 80.2707° E",
    coachName: "Coach Ganesh",
  },

  contact: {
    // International format without '+' or spaces (e.g. 919840012345 for India)
    whatsappNumber: "918248838627",
    phoneDisplay: "+91 82488 38627",
    email: "fiteeclub.info@gmail.com",
    instagramHandle: "@fitee_club",
    instagramUrl: "https://instagram.com/fitee_club",
    locationLabel: "Besant Nagar • Marina • Anna Nagar, Chennai",
  },

  /**
   * LIVE GOOGLE SHEETS BACKEND (100% Free)
   * Follow SETUP_GUIDE.md (takes ~5 minutes) and paste the deployed
   * Google Apps Script Web App URL here (ends in /exec).
   *
   * Leave empty ("") while previewing/customizing — the site will use the
   * sample Chennai schedule & plans below automatically.
   */
  appsScriptUrl: "https://script.google.com/macros/s/AKfycbxVRjG0jjv49UHasNoEYwgtC9IVsp76_hn7k9xXa7eYuiTQCpV7qQNkYwwQg003hgzw/exec",

  /**
   * FALLBACK / DEFAULT TRAINING PLANS
   * Automatically replaced when Ganesh's Google Sheet "Plans" tab is connected.
   */
  defaultPlans: [
    {
      id: "run-club",
      category: "Run Club",
      name: "Chennai Morning Run Club",
      price: "Community",
      cadence: "3x / week • Dawn sessions",
      badge: "All Paces Welcome",
      featured: false,
      description:
        "Structured group roadwork along Chennai's coast and parks. Build aerobic capacity, cadence, and grit alongside people who show up before sunrise.",
      features: [
        "5K, 8K & 10K pace groups with warm-up drills",
        "Interval & tempo sessions to drop your 5K/10K times",
        "Rotating Chennai meetups pinned on Google Maps",
        "Beginner-friendly — no one runs alone",
      ],
      ctaText: "Join the Run Club",
      interestValue: "Running Club",
    },
    {
      id: "boxing-1on1",
      category: "Boxing 1-on-1",
      name: "Private Boxing Coaching",
      price: "1-on-1",
      cadence: "Flexible slots • Custom plan",
      badge: "Most Popular",
      featured: true,
      description:
        "Authentic boxing taught by an MMA coach — not cardio-boxercise. Real stance, head movement, footwork, pad work, and conditioning built around your goals.",
      features: [
        "60-minute private pad work, technique & conditioning",
        "Tailored for beginners, fat loss, or combat-sport prep",
        "Hand wraps & gloves provided for your trial session",
        "Direct feedback, drill homework & progress tracking",
      ],
      ctaText: "Book 1-on-1 Trial",
      interestValue: "Boxing 1-on-1",
    },
    {
      id: "hybrid-athlete",
      category: "Hybrid",
      name: "Fighter Engine (Run + Box)",
      price: "Combo",
      cadence: "Run Club + 2x/wk 1-on-1",
      badge: "Full System",
      featured: false,
      description:
        "The complete combat-athlete conditioning block. Combine structured weekly roadwork with private boxing sessions to build endurance, sharpness, and real athleticism.",
      features: [
        "Full access to all weekly Chennai Run Club sessions",
        "Weekly 1-on-1 boxing pad work & technical coaching",
        "Custom weekly running + recovery split",
        "Direct WhatsApp check-ins with Coach Ganesh",
      ],
      ctaText: "Apply for Hybrid",
      interestValue: "Both — Run Club + Boxing 1-on-1",
    },
  ],

  /**
   * FALLBACK / DEFAULT WEEKLY SCHEDULE & CHENNAI MEETUP SPOTS
   * Automatically replaced when Ganesh's Google Sheet "Schedule" tab is connected.
   */
  defaultSchedule: [
    {
      id: "tue-intervals",
      day: "Tuesday",
      time: "05:45 AM",
      category: "Run Club",
      title: "Coastal Tempo & Strides (5K / 8K)",
      level: "All Paces",
      meetupSpot: "Elliot's Beach — Karl Schmidt Memorial, Besant Nagar",
      mapQuery: "Karl Schmidt Memorial, Besant Nagar, Chennai, Tamil Nadu",
      mapsLink: "",
      notes: "Meet 10 mins early for dynamic warm-up. Carry water.",
    },
    {
      id: "thu-speed",
      day: "Thursday",
      time: "05:45 AM",
      category: "Run Club",
      title: "Track & Speed Intervals",
      level: "Beginner to Fast",
      meetupSpot: "Anna Nagar Tower Park — Main Gate, Chennai",
      mapQuery: "Anna Nagar Tower Park, Chennai, Tamil Nadu",
      mapsLink: "",
      notes: "400m / 800m repeats + cooldown mobility session.",
    },
    {
      id: "sat-long-run",
      day: "Saturday",
      time: "05:30 AM",
      category: "Run Club",
      title: "Sunrise Coastal Long Run (5K / 10K)",
      level: "All Paces • Community",
      meetupSpot: "Marina Beach — Gandhi Statue Promenade, Chennai",
      mapQuery: "Gandhi Statue, Marina Beach, Chennai, Tamil Nadu",
      mapsLink: "",
      notes: "Flagship weekend crew run. Coffee catch-up after cooldown.",
    },
    {
      id: "mon-fri-box-am",
      day: "Mon – Sat",
      time: "07:00 AM – 10:30 AM",
      category: "Boxing 1-on-1",
      title: "Morning Private Boxing & Pad Work",
      level: "1-on-1 • By Slot",
      meetupSpot: "Adyar / Besant Nagar Training Studio, Chennai",
      mapQuery: "Besant Nagar, Chennai, Tamil Nadu",
      mapsLink: "",
      notes: "60-min private sessions. Gloves & wraps provided for first session.",
    },
    {
      id: "mon-fri-box-pm",
      day: "Mon – Fri",
      time: "05:30 PM – 08:30 PM",
      category: "Boxing 1-on-1",
      title: "Evening Technical Boxing & Conditioning",
      level: "1-on-1 • By Slot",
      meetupSpot: "Alwarpet / Mylapore Training Studio, Chennai",
      mapQuery: "Alwarpet, Chennai, Tamil Nadu",
      mapsLink: "",
      notes: "After-work slots. Footwork, combinations, defense & bag work.",
    },
    {
      id: "sun-fighter-cond",
      day: "Sunday",
      time: "06:30 AM",
      category: "Boxing 1-on-1",
      title: "Outdoor Shadowboxing, Footwork & Roadwork",
      level: "Small Group / 1-on-1",
      meetupSpot: "Semmozhi Poonga Gate — Cathedral Road, Chennai",
      mapQuery: "Semmozhi Poonga, Cathedral Road, Chennai, Tamil Nadu",
      mapsLink: "",
      notes: "Fighter conditioning drill session. Message to confirm slot.",
    },
  ],
};
