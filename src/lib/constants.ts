export const SCHOOL = {
  name: "Kids Planet",
  motto: "Explore & Excel",
  tagline: "Explore & Excel · Since 2010",
  description:
    "Established in 2010 by Mrs. Neeta Parmar, Kids Planet is a Pre-Nursery to Class 8 English medium school in the heart of the Kullu Valley. 184 children, 14 teachers, small classes, and real personal attention for every family. Admissions open for 2027-28.",
  founded: 2010,
  // Single source of truth for admissions messaging across the site.
  admissionsYear: "2027-28",
  admissionsSession: "2027 to 2028",
  founder: "Mrs. Neeta Parmar",
  founderTitle: "Founder",
  // LEGACY DRAFT — every word subject to Karan's approval before deploy.
  founderBio:
    "Kids Planet was founded in 2010 by Mrs. Neeta Parmar, whose decades of teaching shaped a simple belief: every child in the valley deserves patient teaching and a high standard, side by side. Alongside Mr. Ranjeet Parmar, she grew a small playgroup into a Pre-Nursery to Class 8 school trusted by hundreds of Kullu families. We remember them with love. Their vision is carried forward today by the founding family's next generation.",
  address: "Kids Planet School, Gurubehar, Dhalpur, Kullu 175101",
  phone: "+919418023454",
  phoneDisplay: "+91 94180 23454",
  email: "kidsplanetkullu@gmail.com",
  // WhatsApp moved to its own number on 20 Dec 2026 (Karan). Calls stay on `phone` above.
  whatsapp: "918091692099",
  whatsappDisplay: "+91 80916 92099",
  classes: "Pre-Nursery – Class 8",
  ageRange: "Ages 2–14",
  timings: {
    weekday: "Mon to Fri: 9:00 AM to 3:00 PM",
    // Pre-Nursery to UKG finish earlier (Karan, 28 Dec 2026). `weekday` is Classes 1 to 8 and the office.
    preschool: "Monday to Friday, 9:00 AM to 1:30 PM",
    saturday: "Saturday: 9:30 AM to 1:30 PM (Classes 2 to 8 only)",
    sunday: "Sunday: Closed",
  },
  social: {
    facebook: "https://www.facebook.com/kidsplanet2010/",
    instagram: "https://www.instagram.com/kidsplanet_kullu/",
    // School page created 21 Dec 2026, run from Karan's profile (super admin).
    linkedin: "https://www.linkedin.com/company/kidsplanetkullu/",
  },
  justdial:
    "https://www.justdial.com/Kullu/Kids-Planet-Above-Circuit-House-Miyanbehar-Dhalpur/9999P1902-1902-221104022902-R7X7_BZDET",
  justdialRating: "4.4",
  // School directory profile (Karan, 20 Dec 2026). Linked plainly (no nofollow) in the footer.
  schoolspedia:
    "https://www.schoolspedia.in/schools/himachal-pradesh/kullu/kullu-2/mc-kullu/kids-planet-school-2040201127",
  // Number of ratings behind it, as Justdial shows (20 Dec 2026). Always show both together.
  justdialCount: "23",
  mapUrl: "https://maps.app.goo.gl/wPPZwpFfuFCcPHuB9",
  // Query embed at the verified Google Business Profile pin (31.9536711, 77.1071943; plus code
  // X434+CWR), checked against the live listing on 20 Dec 2026. The earlier "X436+QPP" code was
  // wrong: it resolves near the river, about 240 m east.
  mapEmbedUrl:
    "https://www.google.com/maps?q=Kids+Planet+School,+X434%2BCWR,+Dhalpur,+Kullu,+Himachal+Pradesh&ll=31.9536711,77.1071943&z=17&output=embed",
  // The GBP place, for anywhere that needs a URL with the coordinates in it.
  mapPlaceUrl: "https://www.google.com/maps/place/Kids+Planet+School/@31.9536711,77.1071943,17z",
  // How parents search the address (GBP search terms).
  landmark: "Above Circuit House Road, Miyanbehar, Gurubehar, Dhalpur",
  // Live numbers from the school database (updated 2026-09-16: 14 active
  // teachers in staff_profiles, ~187 students -> about 13 per teacher).
  stats: [
    { value: "16", label: "Years in Kullu" },
    { value: "14", label: "Teachers" },
    { value: "13:1", label: "Students per Teacher" },
  ],
} as const;

// Journey-first navigation: prospective parents (Learning→Admissions),
// current parents (News), everyone (Contact). URLs unchanged for SEO.
export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/programs", label: "Learning" },
  { href: "/daily-life", label: "School Life" },
  { href: "/admissions", label: "Admissions" },
  { href: "/announcements", label: "News" },
  { href: "/contact", label: "Contact" },
] as const;

export const FOOTER_LINKS = [
  { href: "/about", label: "About Us" },
  { href: "/programs", label: "Programs" },
  { href: "/faculty", label: "Our Faculty" },
  { href: "/daily-life", label: "School Life" },
  { href: "/admissions", label: "Admissions" },
  { href: "/achievements", label: "Achievements" },
  { href: "/gallery", label: "Gallery" },
  { href: "/announcements", label: "Announcements" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy & Child Safety" },
  { href: "/child-safety", label: "Child Safety & POSH" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/PlanetStudio", label: "Planet Studio" },
] as const;
