export interface Designer {
  id: string;
  name: string;
  location: string;
  rating: number;
  reviewCount: number;
  yearsExperience: number;
  priceRange: string;
  image: string;
  style: string;
  tags: string[];
  services: string[];
}

export const designers: Designer[] = [
  {
    id: "aarav-mehta",
    name: "Aarav Mehta Studio",
    location: "Indore",
    rating: 4.9,
    reviewCount: 86,
    yearsExperience: 9,
    priceRange: "5-10 Lakh",
    image: "from-primary/80 via-secondary/60 to-accent/70",
    style: "Modern",
    tags: ["Apartment", "Space Planning", "3D Design"],
    services: ["Full Home Interiors", "Modular Kitchen"],
  },
  {
    id: "riya-sharma",
    name: "Riya Sharma Designs",
    location: "Mumbai",
    rating: 4.8,
    reviewCount: 74,
    yearsExperience: 7,
    priceRange: "10 Lakh+",
    image: "from-accent/80 via-cream to-secondary/70",
    style: "Luxury",
    tags: ["Luxury Homes", "Turnkey", "Lighting"],
    services: ["Full Home Interiors", "Furniture Design"],
  },
  {
    id: "kabir-soni",
    name: "Kabir Soni Interiors",
    location: "Indore",
    rating: 4.9,
    reviewCount: 112,
    yearsExperience: 11,
    priceRange: "3-5 Lakh",
    image: "from-secondary/80 via-primary/50 to-cream-light",
    style: "Contemporary",
    tags: ["Villas", "Renovation", "Custom Storage"],
    services: ["Renovation", "Modular Kitchen"],
  },
  {
    id: "neha-iyer",
    name: "Neha Iyer Studio",
    location: "Bengaluru",
    rating: 4.7,
    reviewCount: 59,
    yearsExperience: 6,
    priceRange: "5-10 Lakh",
    image: "from-cream-light via-accent/60 to-primary/70",
    style: "Minimal",
    tags: ["Minimal Homes", "Rental Makeover", "Decor"],
    services: ["Consultation", "Decor Styling"],
  },
  {
    id: "isha-jain",
    name: "Isha Jain Interiors",
    location: "Delhi",
    rating: 4.8,
    reviewCount: 97,
    yearsExperience: 8,
    priceRange: "10 Lakh+",
    image: "from-primary/70 via-white to-accent/75",
    style: "Classic",
    tags: ["Bungalows", "Classic Decor", "Woodwork"],
    services: ["Full Home Interiors", "Furniture Design"],
  },
  {
    id: "vivaan-rao",
    name: "Vivaan Rao Design Co.",
    location: "Pune",
    rating: 4.6,
    reviewCount: 43,
    yearsExperience: 5,
    priceRange: "Under 3 Lakh",
    image: "from-accent/70 via-secondary/50 to-white",
    style: "Modern",
    tags: ["Budget Homes", "Compact Spaces", "Kitchen"],
    services: ["Consultation", "Modular Kitchen"],
  },
  {
    id: "ananya-kapoor",
    name: "Ananya Kapoor Spaces",
    location: "Jaipur",
    rating: 4.9,
    reviewCount: 68,
    yearsExperience: 10,
    priceRange: "5-10 Lakh",
    image: "from-cream via-primary/45 to-secondary/80",
    style: "Classic",
    tags: ["Heritage", "Color Styling", "Living Rooms"],
    services: ["Full Home Interiors", "Decor Styling"],
  },
  {
    id: "dev-mishra",
    name: "Dev Mishra Atelier",
    location: "Hyderabad",
    rating: 4.7,
    reviewCount: 52,
    yearsExperience: 4,
    priceRange: "3-5 Lakh",
    image: "from-secondary/70 via-cream-light to-accent/70",
    style: "Contemporary",
    tags: ["Smart Homes", "Apartments", "Wardrobes"],
    services: ["Modular Kitchen", "Furniture Design"],
  },
  {
    id: "meera-nair",
    name: "Meera Nair Design House",
    location: "Chennai",
    rating: 4.8,
    reviewCount: 81,
    yearsExperience: 12,
    priceRange: "10 Lakh+",
    image: "from-primary/80 via-accent/50 to-cream",
    style: "Luxury",
    tags: ["Premium Homes", "Turnkey", "Art Curation"],
    services: ["Full Home Interiors", "Renovation"],
  },
];

export const locations = [
  "Indore",
  "Mumbai",
  "Bengaluru",
  "Delhi",
  "Pune",
  "Jaipur",
  "Hyderabad",
  "Chennai",
];

export const budgetRanges = [
  "Under 3 Lakh",
  "3-5 Lakh",
  "5-10 Lakh",
  "10 Lakh+",
];

export const designStyles = [
  "Modern",
  "Minimal",
  "Luxury",
  "Classic",
  "Contemporary",
];

export const serviceOptions = [
  "Full Home Interiors",
  "Modular Kitchen",
  "Furniture Design",
  "Renovation",
  "Consultation",
  "Decor Styling",
];
