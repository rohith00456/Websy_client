export interface ProgramItem {
  id: string;
  index: string;
  title: string;
  tag: string;
  description: string;
  focus: string;
  image: string;
  layout: "tall" | "wide" | "square" | "portrait";
}

export interface EquipmentCategory {
  id: string;
  name: string;
  subtitle: string;
  details: string;
  specs: string[];
  image: string;
}

export interface TrainerSlot {
  id: string;
  slotCode: string;
  namePlaceholder: string;
  specializationPlaceholder: string;
  experiencePlaceholder: string;
  bioPlaceholder: string;
  image: string;
}

export interface MembershipPlan {
  id: string;
  name: string;
  cadence: string;
  pricePlaceholder: string;
  badge?: string;
  featured?: boolean;
  summary: string;
  perks: string[];
}

export interface TestimonialEntry {
  id: string;
  memberNamePlaceholder: string;
  programTagPlaceholder: string;
  quotePlaceholder: string;
  timeframePlaceholder: string;
  image: string;
  beforeLabel: string;
  afterLabel: string;
}

export const HERO_EDITABLE_CONTENT = {
  eyebrow: "TRAIN SMARTER. LIVE STRONGER.",
  headingLine1: "UNLEASH YOUR",
  headingLine2: "TRUE POWER.",
  description:
    "Push your limits. Build strength. Transform your lifestyle with WELFIT GYM.",
  ctaLabel: "GET STARTED",
  // Editable community figure placeholder (not presented as a verified business statistic)
  communityCounterPlaceholder: "+50K",
  communityLabel: "TRUSTED BY FITNESS ENTHUSIASTS",
  communityNote: "Editable community placeholder",
  strategyHeading: "STRENGTH MEETS STRATEGY.",
  strategyBody: "YOUR JOURNEY TO BETTER PERFORMANCE STARTS HERE.",
  avatars: [
    "/images/avatars/avatar-1.jpg",
    "/images/avatars/avatar-2.jpg",
    "/images/avatars/avatar-3.jpg",
  ],
};

export const PROGRAMS_DATA: ProgramItem[] = [
  {
    id: "strength-training",
    index: "01",
    title: "Strength Training",
    tag: "FOUNDATION & MAX FORCE",
    description:
      "Progressive barbell and compound lifting built around biomechanics, force output, and measurable progression.",
    focus: "Squat • Bench • Deadlift • Olympic Racks",
    image: "/images/programs/strength.jpg",
    layout: "tall",
  },
  {
    id: "personal-training",
    index: "02",
    title: "Personal Training",
    tag: "1-ON-1 PERFORMANCE COACHING",
    description:
      "Dedicated coaching tailored to your movement profile, schedule, and performance benchmarks.",
    focus: "Custom Periodization • Form Analysis • Accountability",
    image: "/images/programs/personal.jpg",
    layout: "wide",
  },
  {
    id: "weight-loss",
    index: "03",
    title: "Weight Loss",
    tag: "METABOLIC CONDITIONING",
    description:
      "High-output metabolic intervals, combat bag work, and structured energy systems training.",
    focus: "Interval Conditioning • Heavy Bag • Body Recomposition",
    image: "/images/programs/weight-loss.jpg",
    layout: "portrait",
  },
  {
    id: "muscle-building",
    index: "04",
    title: "Muscle Building",
    tag: "HYPERTROPHY ARCHITECTURE",
    description:
      "Precision hypertrophy blocks targeting mechanical tension, volume control, and balanced symmetry.",
    focus: "Free Weights • Cable Isolation • Controlled Tempo",
    image: "/images/programs/muscle.jpg",
    layout: "square",
  },
  {
    id: "functional-fitness",
    index: "05",
    title: "Functional Fitness",
    tag: "ATHLETIC TURF & POWER",
    description:
      "Sled drives, multi-planar movement, kettlebell complexes, and athletic power across the WELFIT turf.",
    focus: "Turf Sleds • Kettlebells • Battle Ropes",
    image: "/images/programs/functional.jpg",
    layout: "wide",
  },
  {
    id: "cardio-training",
    index: "06",
    title: "Cardio Training",
    tag: "ENGINE & ENDURANCE",
    description:
      "Zone-based aerobic capacity, anaerobic threshold repeats, ski-ergs, rowers, and sprint treadmills.",
    focus: "Performance Treadmills • SkiErgs • Rowers",
    image: "/images/programs/cardio.jpg",
    layout: "portrait",
  },
];

export const EQUIPMENT_DATA: EquipmentCategory[] = [
  {
    id: "dumbbells",
    name: "Dumbbells",
    subtitle: "CALIBRATED URETHANE & KNURLED STEEL",
    details:
      "Full progressive dumbbell runs engineered with balanced weight distribution, precision medium knurling, and matte-black finish.",
    specs: ["Anti-roll hex & round profiles", "Precision knurled grip", "Dedicated heavy racks"],
    image: "/images/equipment-editorial.jpg",
  },
  {
    id: "barbells",
    name: "Barbells",
    subtitle: "OLYMPIC & POWER BAR FLEET",
    details:
      "Competition-grade Olympic bars, stiff powerlifting bars, and calibrated bumper plates built for explosive pulls and heavy squats.",
    specs: ["Needle-bearing sleeve rotation", "Calibrated competition plates", "Dedicated lifting platforms"],
    image: "/images/equipment-plates.jpg",
  },
  {
    id: "weight-machines",
    name: "Weight Machines",
    subtitle: "BIOMECHANICAL PLATE-LOADED & SELECTORIZED",
    details:
      "Smooth-cam selectorized stacks and converging plate-loaded stations mapped to natural joint arcs for maximal muscle recruitment.",
    specs: ["Independent unilateral arms", "Micro-increment stacks", "Ergonomic pivot geometry"],
    image: "/images/equipment-cardio.jpg",
  },
  {
    id: "functional-equipment",
    name: "Functional Training Equipment",
    subtitle: "ATHLETIC TURF, SLEDS & ERGS",
    details:
      "Full-length sprint turf track equipped with weighted prowler sleds, Concept2 rowers, SkiErgs, kettlebells, and plyo stations.",
    specs: ["Marked sprint & sled lanes", "SkiErg & rower bays", "Heavy battle ropes & kettlebells"],
    image: "/images/equipment-turf.jpg",
  },
  {
    id: "strength-stations",
    name: "Strength Training Stations",
    subtitle: "MODULAR HALF-RACKS & MULTI-RIGS",
    details:
      "Heavy-gauge modular power racks, competition benches, pull-up rigs, and dual-pulley functional trainers built for zero-compromise lifting.",
    specs: ["Laser-numbered uprights", "Spotter safety arms", "Integrated band & chain pegs"],
    image: "/images/philosophy-motion.jpg",
  },
];

export const TRAINER_SLOTS: TrainerSlot[] = [
  {
    id: "trainer-slot-1",
    slotCode: "01",
    namePlaceholder: "Coach 01",
    specializationPlaceholder: "Strength & Conditioning",
    experiencePlaceholder: "3 Years Experience",
    bioPlaceholder: "Barbell mechanics, force output, and progressive strength.",
    image: "/images/trainers/trainer-1.jpg",
  },
  {
    id: "trainer-slot-2",
    slotCode: "02",
    namePlaceholder: "Coach 02",
    specializationPlaceholder: "Hypertrophy & Performance",
    experiencePlaceholder: "3 Years Experience",
    bioPlaceholder: "Structured hypertrophy blocks and movement precision.",
    image: "/images/trainers/trainer-2.jpg",
  },
  {
    id: "trainer-slot-3",
    slotCode: "03",
    namePlaceholder: "Coach 03",
    specializationPlaceholder: "Athletic Conditioning",
    experiencePlaceholder: "3 Years Experience",
    bioPlaceholder: "Metabolic conditioning, mobility, and athletic durability.",
    image: "/images/trainers/trainer-3.jpg",
  },
];

export const MEMBERSHIP_PLANS: MembershipPlan[] = [
  {
    id: "monthly",
    name: "Monthly Membership",
    cadence: "FLEXIBLE MONTHLY ACCESS",
    pricePlaceholder: "₹2,500 / MO",
    summary:
      "Full floor access with zero long-term lock-in. Ideal for testing your training cadence at WELFIT GYM.",
    perks: [
      "[Editable perk: Full gym & turf floor access]",
      "[Editable perk: Locker room & recovery lounge]",
      "[Editable perk: Initial movement orientation]",
    ],
  },
  {
    id: "quarterly",
    name: "Quarterly Membership",
    cadence: "90-DAY TRAINING BLOCK",
    pricePlaceholder: "₹10,000 / QTR",
    summary:
      "Built around a structured 12-week transformation cycle with full facility and conditioning bay access.",
    perks: [
      "[Editable perk: Unlimited floor & equipment access]",
      "[Editable perk: Quarterly goal check-in]",
      "[Editable perk: Priority group session booking]",
    ],
  },
  {
    id: "annual",
    name: "Annual Membership",
    cadence: "FULL YEAR COMMITMENT",
    pricePlaceholder: "₹15,000 / YR",
    badge: "MOST POPULAR TIER",
    featured: true,
    summary:
      "Our flagship year-round membership for dedicated athletes committed to long-term strength and conditioning.",
    perks: [
      "[Editable perk: Unrestricted all-zone gym access]",
      "[Editable perk: Priority coaching & workshops]",
      "[Editable perk: Guest pass & recovery privileges]",
    ],
  },
  {
    id: "personal-training",
    name: "Personal Training",
    cadence: "1-ON-1 COACHING PACKAGES",
    pricePlaceholder: "₹5,000 / SESSION",
    summary:
      "Bespoke programming, live form coaching, and progress tracking with a dedicated WELFIT performance coach.",
    perks: [
      "[Editable perk: Customized weekly training split]",
      "[Editable perk: 1-on-1 biomechanical cueing]",
      "[Editable perk: Performance & habit accountability]",
    ],
  },
];

export const TESTIMONIALS_DATA: TestimonialEntry[] = [
  {
    id: "member-1",
    memberNamePlaceholder: "[Member Name Placeholder 01]",
    programTagPlaceholder: "[Program: Strength & Conditioning]",
    timeframePlaceholder: "[Duration Placeholder: X Months]",
    quotePlaceholder:
      "\"[Editable testimonial placeholder: Share how structured coaching, world-class equipment, and consistent training at WELFIT GYM transformed strength, energy, and daily discipline.]\"",
    image: "/images/testimonials/member-1.jpg",
    beforeLabel: "BASELINE PHASE [PLACEHOLDER]",
    afterLabel: "CURRENT RESULT [PLACEHOLDER]",
  },
  {
    id: "member-2",
    memberNamePlaceholder: "[Member Name Placeholder 02]",
    programTagPlaceholder: "[Program: Personal Training & Conditioning]",
    timeframePlaceholder: "[Duration Placeholder: X Months]",
    quotePlaceholder:
      "\"[Editable testimonial placeholder: Highlight measurable progress, coaching attention, and confidence gained inside the WELFIT training environment.]\"",
    image: "/images/testimonials/member-2.jpg",
    beforeLabel: "STARTING POINT [PLACEHOLDER]",
    afterLabel: "MILESTONE [PLACEHOLDER]",
  },
];

export const CONTACT_PLACEHOLDERS = {
  address: "[Editable Address: Street, District, City]",
  phone: "[Editable Phone: +00 000 000 0000]",
  email: "[Editable Email: hello@welfitgym.example]",
  hours: "[Editable Hours: Mon–Sun 05:30 – 23:00]",
  instagram: "https://instagram.com/",
  facebook: "https://facebook.com/",
  whatsapp: "https://wa.me/",
};
