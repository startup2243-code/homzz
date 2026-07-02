"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  BriefcaseBusiness,
  Clock,
  ExternalLink,
  Home,
  Image as ImageIcon,
  MapPin,
  Phone,
  Star,
} from "lucide-react";
import { ContactModal } from "@/components/ContactModal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getApprovedDesignerById } from "@/lib/firestore";
import type { Designer } from "@/lib/types";

type ProfilePageProps = {
  params: {
    id: string;
  };
};

type TabId = "about" | "portfolio" | "services" | "reviews" | "info";
type PortfolioCategory =
  | "All"
  | "Living Room"
  | "Bedroom"
  | "Kitchen"
  | "Office"
  | "Other";

interface PortfolioProject {
  id: string;
  title: string;
  category: Exclude<PortfolioCategory, "All">;
  image?: string;
  palette: string;
}

const tabs: { id: TabId; label: string }[] = [
  { id: "about", label: "About" },
  { id: "portfolio", label: "Portfolio" },
  { id: "services", label: "Services" },
  { id: "reviews", label: "Reviews" },
  { id: "info", label: "Info" },
];

const categories: PortfolioCategory[] = [
  "All",
  "Living Room",
  "Bedroom",
  "Kitchen",
  "Office",
  "Other",
];

const placeholderProjects: PortfolioProject[] = [
  {
    id: "living-room",
    title: "Warm Family Living Room",
    category: "Living Room",
    palette: "from-primary/75 via-secondary/45 to-accent/70",
  },
  {
    id: "bedroom",
    title: "Calm Master Bedroom",
    category: "Bedroom",
    palette: "from-cream-light via-secondary/50 to-primary/65",
  },
  {
    id: "kitchen",
    title: "Modular Kitchen Upgrade",
    category: "Kitchen",
    palette: "from-accent/80 via-cream to-secondary/70",
  },
  {
    id: "office",
    title: "Compact Home Office",
    category: "Office",
    palette: "from-secondary/70 via-white to-primary/65",
  },
  {
    id: "other-foyer",
    title: "Statement Foyer",
    category: "Other",
    palette: "from-primary/70 via-accent/50 to-cream",
  },
  {
    id: "living-room-2",
    title: "Modern Lounge Corner",
    category: "Living Room",
    palette: "from-cream via-primary/45 to-secondary/80",
  },
];

export default function DesignerProfilePage({ params }: ProfilePageProps) {
  const [designer, setDesigner] = useState<Designer | null>(null);
  const [loadError, setLoadError] = useState("");
  const [activeTab, setActiveTab] = useState<TabId>("about");
  const [activeCategory, setActiveCategory] =
    useState<PortfolioCategory>("All");
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const portfolioProjects = useMemo<PortfolioProject[]>(() => {
    if (!designer?.portfolioImages.length) {
      return placeholderProjects;
    }

    return designer.portfolioImages.map((image, index) => ({
      id: `${designer.id}-portfolio-${index}`,
      title: `${image.category} Project`,
      category:
        image.category !== "All" &&
        categories.includes(image.category as PortfolioCategory)
        ? (image.category as Exclude<PortfolioCategory, "All">)
        : "Other",
      image: image.url,
      palette: placeholderProjects[index % placeholderProjects.length].palette,
    }));
  }, [designer]);

  const filteredProjects = useMemo(() => {
    if (activeCategory === "All") {
      return portfolioProjects;
    }

    return portfolioProjects.filter(
      (project) => project.category === activeCategory,
    );
  }, [activeCategory, portfolioProjects]);

  useEffect(() => {
    let isMounted = true;

    async function loadDesigner() {
      setIsLoading(true);
      setLoadError("");

      try {
        await new Promise((resolve) => window.setTimeout(resolve, 450));
        const approvedDesigner = await getApprovedDesignerById(params.id);

        if (isMounted) {
          setDesigner(approvedDesigner);
        }
      } catch (error) {
        if (isMounted) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Could not load this designer profile.",
          );
          setDesigner(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadDesigner();

    return () => {
      isMounted = false;
    };
  }, [params.id]);

  if (isLoading) {
    return <DesignerProfileSkeleton />;
  }

  if (!designer) {
    return (
      <main className="min-h-screen bg-cream px-4 py-16 text-text-dark sm:px-6 lg:px-8">
        <Card interactive={false} className="mx-auto max-w-2xl p-8 text-center">
          <h1 className="font-heading text-3xl font-bold">
            Designer not found
          </h1>
          <p className="mt-3 text-text-dark/65">
            {loadError ||
              "This profile may be pending approval, rejected, or not listed on Homzz yet."}
          </p>
          <Link href="/designers" className="mt-6 inline-flex">
            <Button>Browse Designers</Button>
          </Link>
        </Card>
      </main>
    );
  }

  const projectsCompleted = Math.max(
    designer.reviewCount + designer.yearsExperience * 8,
    designer.portfolioImages.length,
  );
  const phoneNumber = "+919876543210";
  const bio =
    designer.bio ||
    `${designer.name} is a ${designer.style.toLowerCase()} interior design studio based in ${designer.location}, helping homeowners plan practical, beautiful spaces with clear budgets and reliable execution.`;

  return (
    <main className="min-h-screen bg-cream pb-40 text-text-dark lg:pb-0">
      <section className="px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <nav aria-label="Breadcrumb" className="text-sm text-text-dark/60">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="font-semibold hover:text-primary">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href="/designers"
                  className="font-semibold hover:text-primary"
                >
                  Designers
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="font-semibold text-primary">{designer.name}</li>
            </ol>
          </nav>

          <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
            <div className="min-w-0 space-y-6">
              <Card interactive={false} className="p-5 sm:p-6">
                <div className="flex flex-col gap-5 sm:flex-row">
                  <div
                    className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/80 via-secondary/60 to-accent/70 text-white shadow-lg"
                    aria-label={`${designer.name} logo placeholder`}
                    role="img"
                  >
                    <span className="font-heading text-3xl font-bold">
                      {designer.name
                        .split(" ")
                        .slice(0, 2)
                        .map((part) => part[0])
                        .join("")}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div>
                        <h1 className="font-heading text-3xl font-bold text-text-dark sm:text-4xl">
                          {designer.name}
                        </h1>
                        <p className="mt-2 flex items-center gap-2 text-text-dark/65">
                          <MapPin aria-hidden="true" className="h-4 w-4" />
                          {designer.location}, India
                        </p>
                      </div>
                      <Badge variant="verified" label="Verified Designer" />
                    </div>

                    <div className="mt-5 grid gap-3 sm:grid-cols-3">
                      <ProfileMetric
                        label={`${designer.rating} (${designer.reviewCount} reviews)`}
                        icon={<Star className="h-4 w-4 fill-accent text-accent" />}
                      />
                      <ProfileMetric
                        label={`${designer.yearsExperience}+ years experience`}
                        icon={
                          <BriefcaseBusiness className="h-4 w-4 text-primary" />
                        }
                      />
                      <ProfileMetric
                        label={`${projectsCompleted}+ projects completed`}
                        icon={<Home className="h-4 w-4 text-primary" />}
                      />
                    </div>

                    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                      <Button
                        type="button"
                        onClick={() => setIsContactModalOpen(true)}
                      >
                        Contact Designer
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        leftIcon={<Phone aria-hidden="true" className="h-4 w-4" />}
                        onClick={() => window.open(`tel:${phoneNumber}`, "_self")}
                      >
                        Call Now
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>

              <Card interactive={false} className="p-5 sm:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-sm font-bold uppercase text-primary">
                      Portfolio preview
                    </p>
                    <h2 className="mt-1 font-heading text-2xl font-bold">
                      Recent home transformations
                    </h2>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    rightIcon={
                      <ExternalLink aria-hidden="true" className="h-4 w-4" />
                    }
                    onClick={() => setActiveTab("portfolio")}
                  >
                    View More Photos
                  </Button>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {portfolioProjects.slice(0, 6).map((project) => (
                    <PortfolioImage key={project.id} project={project} />
                  ))}
                </div>
              </Card>

              <Card interactive={false} className="overflow-hidden p-0">
                <div
                  className="flex gap-2 overflow-x-auto border-b border-primary/10 p-3"
                  role="tablist"
                  aria-label="Designer profile sections"
                >
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === tab.id}
                      className={`shrink-0 rounded-lg px-4 py-2 text-sm font-bold transition ${
                        activeTab === tab.id
                          ? "bg-primary text-white"
                          : "text-text-dark/65 hover:bg-cream hover:text-primary"
                      }`}
                      onClick={() => setActiveTab(tab.id)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22 }}
                  className="p-5 sm:p-6"
                  role="tabpanel"
                >
                  {activeTab === "about" ? (
                    <div>
                      <h2 className="font-heading text-2xl font-bold">
                        About {designer.name}
                      </h2>
                      <p className="mt-4 max-w-3xl leading-7 text-text-dark/70">
                        {bio}
                      </p>
                    </div>
                  ) : null}

                  {activeTab === "portfolio" ? (
                    <div>
                      <h2 className="font-heading text-2xl font-bold">
                        Portfolio
                      </h2>
                      <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
                        {categories.map((category) => (
                          <button
                            key={category}
                            type="button"
                            className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition ${
                              activeCategory === category
                                ? "bg-primary text-white"
                                : "bg-cream text-text-dark/65 hover:text-primary"
                            }`}
                            onClick={() => setActiveCategory(category)}
                          >
                            {category}
                          </button>
                        ))}
                      </div>
                      <div className="mt-5 grid gap-4 sm:grid-cols-2">
                        {filteredProjects.map((project) => (
                          <PortfolioImage key={project.id} project={project} />
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {activeTab === "services" ? (
                    <div>
                      <h2 className="font-heading text-2xl font-bold">
                        Services Offered
                      </h2>
                      <div className="mt-5 grid gap-3 sm:grid-cols-2">
                        {designer.services.map((service) => (
                          <div
                            key={service}
                            className="flex items-center gap-3 rounded-xl bg-cream-light p-4"
                          >
                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                              <ImageIcon aria-hidden="true" className="h-5 w-5" />
                            </span>
                            <span className="font-semibold">{service}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {activeTab === "reviews" ? (
                    <div className="rounded-xl bg-cream-light p-8 text-center">
                      <Star
                        aria-hidden="true"
                        className="mx-auto h-10 w-10 fill-accent text-accent"
                      />
                      <h2 className="mt-4 font-heading text-2xl font-bold">
                        Reviews coming soon
                      </h2>
                      <p className="mt-2 text-text-dark/65">
                        Homzz MVP profiles will show homeowner reviews here
                        soon.
                      </p>
                    </div>
                  ) : null}

                  {activeTab === "info" ? (
                    <div>
                      <h2 className="font-heading text-2xl font-bold">
                        Contact & Studio Info
                      </h2>
                      <div className="mt-5 grid gap-4 sm:grid-cols-2">
                        <InfoItem label="Phone" value={phoneNumber} />
                        <InfoItem label="Email" value="hello@homzz.in" />
                        <InfoItem
                          label="Working hours"
                          value="Mon-Sat, 10:00 AM - 7:00 PM"
                        />
                        <InfoItem
                          label="Address"
                          value={`${designer.location} Design District, India`}
                        />
                      </div>
                    </div>
                  ) : null}
                </motion.div>
              </Card>
            </div>

            <aside className="hidden lg:block">
              <ContactSidebar
                priceRange={designer.priceRange}
                phoneNumber={phoneNumber}
                onOpenContact={() => setIsContactModalOpen(true)}
              />
            </aside>
          </div>
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-[4.5rem] z-50 border-t border-primary/10 bg-white p-3 shadow-2xl lg:hidden">
        <div className="grid grid-cols-2 gap-3">
          <Button
            type="button"
            onClick={() => setIsContactModalOpen(true)}
          >
            Contact Designer
          </Button>
          <Button
            type="button"
            variant="secondary"
            leftIcon={<Phone aria-hidden="true" className="h-4 w-4" />}
            onClick={() => window.open(`tel:${phoneNumber}`, "_self")}
          >
            Call Now
          </Button>
        </div>
      </div>

      <ContactModal
        designerId={designer.id}
        designerName={designer.name}
        designerPhone={phoneNumber}
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
      />
    </main>
  );
}

function DesignerProfileSkeleton() {
  return (
    <main className="min-h-screen bg-cream px-4 py-8 pb-40 text-text-dark sm:px-6 lg:px-8 lg:pb-0">
      <div className="mx-auto max-w-7xl">
        <div className="h-4 w-56 animate-pulse rounded bg-primary/10" />
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="min-w-0 space-y-6">
            <Card interactive={false} className="p-5 sm:p-6">
              <div className="flex flex-col gap-5 sm:flex-row">
                <div className="h-24 w-24 animate-pulse rounded-2xl bg-primary/10" />
                <div className="flex-1">
                  <div className="h-9 w-3/4 animate-pulse rounded bg-primary/10" />
                  <div className="mt-4 h-4 w-40 animate-pulse rounded bg-primary/10" />
                  <div className="mt-6 grid gap-3 sm:grid-cols-3">
                    {Array.from({ length: 3 }).map((_, index) => (
                      <div
                        key={index}
                        className="h-12 animate-pulse rounded-xl bg-primary/10"
                      />
                    ))}
                  </div>
                </div>
              </div>
            </Card>
            <Card interactive={false} className="p-5 sm:p-6">
              <div className="h-7 w-64 animate-pulse rounded bg-primary/10" />
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div
                    key={index}
                    className="aspect-[4/3] animate-pulse rounded-xl bg-primary/10"
                  />
                ))}
              </div>
            </Card>
          </div>
          <Card
            interactive={false}
            className="hidden h-80 animate-pulse bg-primary/10 lg:block"
          >
            <span className="sr-only">Loading contact card</span>
          </Card>
        </div>
      </div>
    </main>
  );
}

interface ProfileMetricProps {
  icon: React.ReactNode;
  label: string;
}

function ProfileMetric({ icon, label }: ProfileMetricProps) {
  return (
    <div className="flex items-center gap-2 rounded-xl bg-cream-light px-3 py-3 text-sm font-semibold text-text-dark/75">
      {icon}
      {label}
    </div>
  );
}

function PortfolioImage({ project }: { project: PortfolioProject }) {
  return (
    <div
      className={`group relative aspect-[4/3] overflow-hidden rounded-xl bg-gradient-to-br ${project.palette} bg-cover bg-center`}
      style={
        project.image
          ? {
              backgroundImage: `linear-gradient(rgba(33,33,33,0.08), rgba(33,33,33,0.08)), url(${project.image})`,
            }
          : undefined
      }
      role="img"
      aria-label={project.title}
    >
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-text-dark/70 to-transparent p-4 text-white">
        <p className="text-xs font-bold uppercase text-white/75">
          {project.category}
        </p>
        <p className="font-heading text-lg font-bold">{project.title}</p>
      </div>
    </div>
  );
}

interface InfoItemProps {
  label: string;
  value: string;
}

function InfoItem({ label, value }: InfoItemProps) {
  return (
    <div className="rounded-xl bg-cream-light p-4">
      <p className="text-xs font-bold uppercase text-text-dark/50">{label}</p>
      <p className="mt-2 font-semibold text-text-dark">{value}</p>
    </div>
  );
}

interface ContactSidebarProps {
  onOpenContact: () => void;
  phoneNumber: string;
  priceRange: string;
}

function ContactSidebar({
  onOpenContact,
  phoneNumber,
  priceRange,
}: ContactSidebarProps) {
  return (
    <Card interactive={false} className="sticky top-8 p-5">
      <h2 className="font-heading text-xl font-bold">Contact Designer</h2>
      <p className="mt-2 text-sm text-text-dark/65">
        Share your requirement and get a direct response from the studio.
      </p>
      <div className="mt-5 rounded-xl bg-cream-light p-4">
        <p className="text-xs font-bold uppercase text-text-dark/50">
          Project budget
        </p>
        <p className="mt-1 font-heading text-xl font-bold text-primary">
          {priceRange}
        </p>
      </div>
      <div className="mt-5 grid gap-3">
        <Button
          type="button"
          onClick={onOpenContact}
        >
          Contact Designer
        </Button>
        <Button
          type="button"
          variant="secondary"
          leftIcon={<Phone aria-hidden="true" className="h-4 w-4" />}
          onClick={() => window.open(`tel:${phoneNumber}`, "_self")}
        >
          Call Now
        </Button>
      </div>
      <div className="mt-5 flex items-start gap-2 rounded-xl bg-cream p-3 text-sm text-text-dark/65">
        <Clock aria-hidden="true" className="mt-0.5 h-4 w-4 text-primary" />
        Usually responds within business hours.
      </div>
    </Card>
  );
}
