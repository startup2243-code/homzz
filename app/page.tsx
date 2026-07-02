"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Facebook,
  Home as HomeIcon,
  Instagram,
  Linkedin,
  MapPin,
  Menu,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getApprovedDesigners } from "@/lib/firestore";
import type { Designer } from "@/lib/types";

const navLinks = ["Home", "Designers", "How it Works", "About Us"];

const trustBadges = [
  { label: "Verified Designers", icon: ShieldCheck },
  { label: "Real Portfolios", icon: HomeIcon },
  { label: "Easy to Connect", icon: Users },
  { label: "100% Free for Homeowners", icon: CheckCircle2 },
];

const workSteps = [
  {
    title: "Search",
    description: "Find designers by city, locality, style, or project need.",
    icon: Search,
  },
  {
    title: "Explore",
    description: "Compare verified portfolios, ratings, and past home projects.",
    icon: Sparkles,
  },
  {
    title: "Connect",
    description: "Contact your shortlisted designers directly from Homzz.",
    icon: Users,
  },
  {
    title: "Design",
    description: "Start planning your dream interiors with the right expert.",
    icon: HomeIcon,
  },
];

const footerLinks = ["Home", "Designers", "How it Works", "About Us"];

export default function Home() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [topDesigners, setTopDesigners] = useState<Designer[]>([]);
  const [isLoadingDesigners, setIsLoadingDesigners] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadTopDesigners() {
      try {
        const designers = await getApprovedDesigners(4);

        if (isMounted) {
          setTopDesigners(designers);
        }
      } catch (error) {
        console.error("Homepage top designers fetch error:", error);
      } finally {
        if (isMounted) {
          setIsLoadingDesigners(false);
        }
      }
    }

    void loadTopDesigners();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <main className="min-h-screen bg-cream pb-20 text-text-dark lg:pb-0">
      <header className="sticky top-0 z-50 border-b border-primary/10 bg-cream/90 backdrop-blur">
        <nav
          aria-label="Main navigation"
          className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8"
        >
          <a
            href="#home"
            className="font-heading text-2xl font-bold tracking-wide text-primary"
            aria-label="Homzz home"
          >
            HOMZZ
          </a>

          <div className="hidden items-center gap-8 lg:flex">
            {navLinks.map((link) => (
              <a
                key={link}
                href={`#${link.toLowerCase().replaceAll(" ", "-")}`}
                className="text-sm font-semibold text-text-dark/75 transition hover:text-primary"
              >
                {link}
              </a>
            ))}
          </div>

          <div className="hidden lg:block">
            <Link href="/become-a-designer">
              <Button size="md">Join as Designer</Button>
            </Link>
          </div>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-primary/15 bg-white text-primary lg:hidden"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            {isMenuOpen ? (
              <X aria-hidden="true" className="h-5 w-5" />
            ) : (
              <Menu aria-hidden="true" className="h-5 w-5" />
            )}
          </button>
        </nav>

        {isMenuOpen ? (
          <div className="border-t border-primary/10 bg-cream px-4 py-4 shadow-lg lg:hidden">
            <div className="mx-auto flex max-w-7xl flex-col gap-3">
              {navLinks.map((link) => (
                <a
                  key={link}
                  href={`#${link.toLowerCase().replaceAll(" ", "-")}`}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-text-dark/75 transition hover:bg-white hover:text-primary"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link}
                </a>
              ))}
              <Link href="/become-a-designer" onClick={() => setIsMenuOpen(false)}>
                <Button className="mt-2 w-full">Join as Designer</Button>
              </Link>
            </div>
          </div>
        ) : null}
      </header>

      <section id="home" className="overflow-hidden px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.02fr_0.98fr]">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
          >
            <p className="mb-4 inline-flex rounded-full bg-white px-4 py-2 text-sm font-semibold text-primary shadow-sm">
              Verified interior designers across India
            </p>
            <h1 className="font-heading text-4xl font-bold leading-tight text-text-dark sm:text-5xl lg:text-6xl">
              Find Trusted{" "}
              <span className="text-primary">Interior Designers</span> For Your
              Dream Home
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-text-dark/70 sm:text-lg">
              Discover the best interior designers in your city. View
              portfolios, compare and connect directly.
            </p>

            <form
              className="mt-8 flex flex-col gap-3 rounded-2xl bg-white p-3 shadow-xl shadow-primary/10 sm:flex-row"
              aria-label="Search designers"
            >
              <label htmlFor="designer-search" className="sr-only">
                Search by city, locality or designer
              </label>
              <div className="relative min-w-0 flex-1">
                <Search
                  aria-hidden="true"
                  className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-text-dark/40"
                />
                <input
                  id="designer-search"
                  type="search"
                  placeholder="Search by city, locality or designer..."
                  className="min-h-12 w-full rounded-lg border border-primary/10 bg-cream-light px-4 pl-12 text-base text-text-dark outline-none transition placeholder:text-text-dark/45 focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <Button type="submit" size="lg" className="w-full sm:w-auto">
                Search Designers
              </Button>
            </form>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {trustBadges.map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex items-center gap-2 text-sm font-semibold text-text-dark/75"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Icon aria-hidden="true" className="h-4 w-4" />
                  </span>
                  {label}
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.12, ease: "easeOut" }}
            className="relative"
          >
            <div
              className="aspect-[4/3] rounded-2xl border border-white/70 bg-gradient-to-br from-white via-cream-light to-secondary/40 p-4 shadow-2xl shadow-primary/15"
              aria-label="Living room interior preview"
              role="img"
            >
              <div className="flex h-full flex-col justify-end overflow-hidden rounded-xl bg-gradient-to-br from-primary/15 via-accent/20 to-white p-5">
                <div className="mb-7 h-24 rounded-xl bg-white/80 shadow-lg" />
                <div className="grid grid-cols-[1fr_0.65fr] gap-4">
                  <div className="h-24 rounded-xl bg-primary/75 shadow-lg" />
                  <div className="h-24 rounded-xl bg-accent/80 shadow-lg" />
                </div>
              </div>
            </div>
            <div className="absolute -bottom-5 left-5 rounded-xl bg-white px-4 py-3 shadow-xl">
              <p className="text-xs font-semibold uppercase text-primary">
                500+ designers
              </p>
              <p className="text-sm font-semibold text-text-dark">
                Ready to help you build better
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      <section id="designers" className="bg-white px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-end justify-between gap-4">
            <SectionHeading
              title="Top Designers in Your City"
              subtitle="Shortlist trusted professionals with verified work and local expertise."
            />
            <Link
              href="/designers"
              className="hidden items-center gap-2 text-sm font-bold text-primary transition hover:text-accent sm:inline-flex"
            >
              View All <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 flex gap-5 overflow-x-auto pb-4 [scrollbar-width:thin]">
            {isLoadingDesigners
              ? [0, 1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="min-h-[330px] min-w-[260px] flex-1 animate-pulse rounded-xl bg-cream-light sm:min-w-[280px] lg:min-w-0"
                  />
                ))
              : null}

            {!isLoadingDesigners && topDesigners.length === 0 ? (
              <Card interactive={false} className="min-w-full text-center">
                <p className="font-semibold text-text-dark/65">
                  Approved designers will appear here after admin review.
                </p>
              </Card>
            ) : null}

            {!isLoadingDesigners && topDesigners.map((designer) => (
              <Card
                key={designer.id}
                className="min-w-[260px] flex-1 p-4 sm:min-w-[280px] lg:min-w-0"
              >
                {designer.portfolioImages[0]?.url ? (
                  <div
                    className="aspect-[4/3] rounded-xl bg-cover bg-center"
                    style={{
                      backgroundImage: `url(${designer.portfolioImages[0].url})`,
                    }}
                    aria-label={`${designer.name} portfolio preview`}
                    role="img"
                  />
                ) : (
                  <div
                    className="aspect-[4/3] rounded-xl bg-gradient-to-br from-primary/80 via-secondary/60 to-accent/70"
                    aria-label={`${designer.name} portfolio preview`}
                    role="img"
                  />
                )}
                <div className="mt-4 flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-heading text-lg font-bold text-text-dark">
                      {designer.name}
                    </h3>
                    <p className="mt-1 flex items-center gap-1 text-sm text-text-dark/60">
                      <MapPin aria-hidden="true" className="h-4 w-4" />
                      {designer.location}
                    </p>
                  </div>
                  <Badge variant="rating" label={designer.rating.toFixed(1)} />
                </div>
                <Link href={`/designers/${designer.id}`}>
                  <Button className="mt-5 w-full" variant="secondary">
                    View Profile
                  </Button>
                </Link>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            align="center"
            title="How Homzz Works"
            subtitle="From search to first conversation, Homzz keeps the process simple."
          />

          <div className="mt-10 grid gap-6 md:grid-cols-4">
            {workSteps.map(({ description, icon: Icon, title }, index) => (
              <div key={title} className="relative">
                {index < workSteps.length - 1 ? (
                  <div className="absolute left-[calc(50%+2.5rem)] top-10 hidden w-[calc(100%-5rem)] border-t border-dashed border-primary/35 md:block">
                    <ArrowRight
                      aria-hidden="true"
                      className="absolute -right-2 -top-2 h-4 w-4 text-primary"
                    />
                  </div>
                ) : null}
                <Card interactive={false} className="relative h-full text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-primary/20">
                    <Icon aria-hidden="true" className="h-7 w-7" />
                  </div>
                  <p className="mt-5 text-sm font-bold text-accent">
                    Step {index + 1}
                  </p>
                  <h3 className="mt-2 font-heading text-xl font-bold text-text-dark">
                    {title}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-text-dark/65">
                    {description}
                  </p>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl rounded-2xl bg-primary px-6 py-10 text-white shadow-2xl shadow-primary/20 sm:px-10 lg:flex lg:items-center lg:justify-between lg:gap-8">
          <div>
            <h2 className="font-heading text-3xl font-bold">
              Are you an Interior Designer?
            </h2>
            <p className="mt-3 max-w-2xl text-white/85">
              Join Homzz and get discovered by thousands of homeowners.
            </p>
          </div>
          <Link href="/become-a-designer">
            <Button
              variant="secondary"
              size="lg"
              className="mt-6 border-white bg-white text-primary hover:bg-cream lg:mt-0"
            >
              Join as Designer
            </Button>
          </Link>
        </div>
      </section>

      <footer id="about-us" className="bg-text-dark px-4 py-10 text-white sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-[1.2fr_0.8fr_0.8fr]">
          <div>
            <a
              href="#home"
              className="font-heading text-2xl font-bold tracking-wide text-secondary"
              aria-label="Homzz home"
            >
              HOMZZ
            </a>
            <p className="mt-3 max-w-sm text-sm leading-6 text-white/70">
              Ghar Sajane ki Shuruaat Yahin Se
            </p>
          </div>

          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wide text-white">
              Quick Links
            </h3>
            <div className="mt-4 grid gap-3">
              {footerLinks.map((link) => (
                <a
                  key={link}
                  href={`#${link.toLowerCase().replaceAll(" ", "-")}`}
                  className="text-sm text-white/70 transition hover:text-secondary"
                >
                  {link}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wide text-white">
              Follow
            </h3>
            <div className="mt-4 flex gap-3">
              {[
                { label: "Instagram", icon: Instagram },
                { label: "Facebook", icon: Facebook },
                { label: "LinkedIn", icon: Linkedin },
              ].map(({ icon: Icon, label }) => (
                <a
                  key={label}
                  href="#home"
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-secondary hover:text-text-dark"
                >
                  <Icon aria-hidden="true" className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
