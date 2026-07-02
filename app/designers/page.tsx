"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BriefcaseBusiness,
  ChevronDown,
  Filter,
  MapPin,
  SearchX,
  SlidersHorizontal,
  Star,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getApprovedDesigners } from "@/lib/firestore";
import {
  budgetRanges,
  designStyles,
  locations,
  serviceOptions,
} from "@/lib/dummy-data";
import type { Designer } from "@/lib/types";

interface FilterState {
  location: string;
  budget: string;
  style: string;
  minExperience: string;
  service: string;
}

const initialFilters: FilterState = {
  location: "",
  budget: "",
  style: "",
  minExperience: "",
  service: "",
};

const experienceOptions = [
  { label: "Any experience", value: "" },
  { label: "3+ years", value: "3" },
  { label: "5+ years", value: "5" },
  { label: "8+ years", value: "8" },
  { label: "10+ years", value: "10" },
];

export default function DesignersPage() {
  const [designers, setDesigners] = useState<Designer[]>([]);
  const [loadError, setLoadError] = useState("");
  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [draftFilters, setDraftFilters] = useState<FilterState>(initialFilters);
  const [isMoreFiltersOpen, setIsMoreFiltersOpen] = useState(false);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(6);

  useEffect(() => {
    let isMounted = true;

    async function loadDesigners() {
      setIsLoading(true);
      setLoadError("");

      try {
        await new Promise((resolve) => window.setTimeout(resolve, 450));
        const approvedDesigners = await getApprovedDesigners();

        if (isMounted) {
          setDesigners(approvedDesigners);
        }
      } catch (error) {
        if (isMounted) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Could not load designers. Please try again.",
          );
          setDesigners([]);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadDesigners();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredDesigners = useMemo(() => {
    return designers.filter((designer) => {
      const minExperience = Number(filters.minExperience || 0);

      return (
        (!filters.location || designer.location === filters.location) &&
        (!filters.budget || designer.priceRange === filters.budget) &&
        (!filters.style || designer.style === filters.style) &&
        (!filters.service || designer.services.includes(filters.service)) &&
        designer.yearsExperience >= minExperience
      );
    });
  }, [designers, filters]);

  const shownDesigners = filteredDesigners.slice(0, visibleCount);

  function updateFilter(key: keyof FilterState, value: string) {
    setFilters((current) => ({ ...current, [key]: value }));
    setVisibleCount(6);
  }

  function updateDraftFilter(key: keyof FilterState, value: string) {
    setDraftFilters((current) => ({ ...current, [key]: value }));
  }

  function applyDraftFilters() {
    setFilters(draftFilters);
    setVisibleCount(6);
    setIsMoreFiltersOpen(false);
    setIsMobileFiltersOpen(false);
  }

  function openMoreFilters() {
    setDraftFilters(filters);
    setIsMoreFiltersOpen(true);
  }

  function openMobileFilters() {
    setDraftFilters(filters);
    setIsMobileFiltersOpen(true);
  }

  function clearFilters() {
    setFilters(initialFilters);
    setDraftFilters(initialFilters);
    setVisibleCount(6);
  }

  return (
    <main className="min-h-screen bg-cream pb-20 text-text-dark lg:pb-0">
      <section className="px-4 pb-8 pt-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <nav aria-label="Breadcrumb" className="text-sm text-text-dark/60">
            <ol className="flex items-center gap-2">
              <li>
                <Link href="/" className="font-semibold hover:text-primary">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="font-semibold text-primary">Designers</li>
            </ol>
          </nav>

          <div className="mt-8">
            <SectionHeading
              title="Browse Interior Designers"
              subtitle="Find the perfect designer for your home"
            />
          </div>
        </div>
      </section>

      <section className="sticky top-0 z-40 border-y border-primary/10 bg-cream/95 px-4 py-4 backdrop-blur sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="hidden items-center gap-3 lg:flex">
            <FilterSelect
              label="Location/City"
              value={filters.location}
              options={locations}
              onChange={(value) => updateFilter("location", value)}
            />
            <FilterSelect
              label="Budget"
              value={filters.budget}
              options={budgetRanges}
              onChange={(value) => updateFilter("budget", value)}
            />
            <FilterSelect
              label="Style"
              value={filters.style}
              options={designStyles}
              onChange={(value) => updateFilter("style", value)}
            />
            <Button
              type="button"
              variant="secondary"
              leftIcon={<SlidersHorizontal aria-hidden="true" className="h-4 w-4" />}
              onClick={openMoreFilters}
            >
              More Filters
            </Button>
            <Button type="button" onClick={() => setVisibleCount(6)}>
              Apply Filters
            </Button>
            <button
              type="button"
              className="text-sm font-semibold text-text-dark/55 transition hover:text-primary"
              onClick={clearFilters}
            >
              Clear
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 lg:hidden">
            <p className="text-sm font-semibold text-text-dark/70">
              Refine your search
            </p>
            <Button
              type="button"
              size="sm"
              leftIcon={<Filter aria-hidden="true" className="h-4 w-4" />}
              onClick={openMobileFilters}
            >
              Filters
            </Button>
          </div>
        </div>
      </section>

      <section className="px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-heading text-lg font-bold text-text-dark">
              {isLoading ? "Loading Designers..." : `${filteredDesigners.length || "No"} Designers Found`}
              {filteredDesigners.length > 0 ? (
                <span className="ml-2 text-sm font-semibold text-text-dark/55">
                  from 120+ listed designers
                </span>
              ) : null}
            </p>
            <p className="text-sm text-text-dark/60">
              Showing verified professionals for Indian homes
            </p>
          </div>

          {loadError ? (
            <Card interactive={false} className="mt-6 border-red-200 bg-red-50 p-5">
              <p className="font-semibold text-red-700">{loadError}</p>
              <Button className="mt-4" type="button" onClick={() => window.location.reload()}>
                Try Again
              </Button>
            </Card>
          ) : null}

          {!loadError ? (
            isLoading ? (
              <DesignerGridSkeleton />
            ) : shownDesigners.length > 0 ? (
              <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {shownDesigners.map((designer) => (
                <Card key={designer.id} className="p-4">
                  <div
                    className="aspect-[4/3] rounded-xl bg-gradient-to-br from-primary/70 via-secondary/50 to-accent/70 bg-cover bg-center"
                    style={
                      designer.portfolioImages[0]?.url
                        ? {
                            backgroundImage: `linear-gradient(rgba(33,33,33,0.05), rgba(33,33,33,0.05)), url(${designer.portfolioImages[0].url})`,
                          }
                        : undefined
                    }
                    role="img"
                    aria-label={`${designer.name} portfolio thumbnail`}
                  />
                  <div className="mt-4 flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-heading text-xl font-bold text-text-dark">
                        {designer.name}
                      </h2>
                      <p className="mt-1 flex items-center gap-1.5 text-sm text-text-dark/60">
                        <MapPin aria-hidden="true" className="h-4 w-4" />
                        {designer.location}
                      </p>
                    </div>
                    <Badge variant="verified" label="Verified" />
                  </div>

                  <div className="mt-4 flex flex-wrap gap-3 text-sm text-text-dark/70">
                    <span className="inline-flex items-center gap-1.5">
                      <Star
                        aria-hidden="true"
                        className="h-4 w-4 fill-accent text-accent"
                      />
                      <strong className="text-text-dark">{designer.rating}</strong>
                      ({designer.reviewCount} reviews)
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <BriefcaseBusiness
                        aria-hidden="true"
                        className="h-4 w-4 text-primary"
                      />
                      {designer.yearsExperience}+ years
                    </span>
                  </div>

                  <div className="mt-4 rounded-lg bg-cream-light px-4 py-3">
                    <p className="text-xs font-semibold uppercase text-text-dark/50">
                      Starting budget
                    </p>
                    <p className="mt-1 font-heading text-lg font-bold text-primary">
                      {designer.priceRange}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {[designer.style, ...designer.services].slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-cream px-3 py-1 text-xs font-semibold text-text-dark/65"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <Link href={`/designers/${designer.id}`} className="mt-5 block">
                    <Button className="w-full" variant="secondary">
                      View Profile
                    </Button>
                  </Link>
                </Card>
              ))}
              </div>
            ) : (
              <Card interactive={false} className="mt-6 p-8 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                <SearchX aria-hidden="true" className="h-8 w-8" />
              </div>
              <h2 className="font-heading text-2xl font-bold text-text-dark">
                No designers found
              </h2>
              <p className="mt-2 text-text-dark/65">
                We could not find designers matching these filters. Try clearing
                them or widening your search.
              </p>
              <Button className="mt-5" type="button" onClick={clearFilters}>
                Clear Filters
              </Button>
              </Card>
            )
          ) : null}

          {!isLoading && visibleCount < filteredDesigners.length ? (
            <div className="mt-8 flex justify-center">
              <Button
                type="button"
                size="lg"
                variant="secondary"
                onClick={() => setVisibleCount((count) => count + 3)}
              >
                Load More
              </Button>
            </div>
          ) : null}
        </div>
      </section>

      {isMoreFiltersOpen ? (
        <aside
          className="fixed inset-0 z-50 hidden bg-text-dark/40 lg:block"
          aria-label="More filters"
        >
          <div className="ml-auto flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <FilterPanelHeader
              title="More Filters"
              onClose={() => setIsMoreFiltersOpen(false)}
            />
            <FilterPanelBody
              filters={draftFilters}
              onChange={updateDraftFilter}
              includePrimaryFilters={false}
            />
            <FilterPanelFooter
              onClear={() => setDraftFilters(initialFilters)}
              onApply={applyDraftFilters}
            />
          </div>
        </aside>
      ) : null}

      {isMobileFiltersOpen ? (
        <div className="fixed inset-0 z-50 bg-text-dark/40 lg:hidden">
          <div
            className="absolute inset-x-0 bottom-0 max-h-[88vh] overflow-hidden rounded-t-2xl bg-white shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label="Designer filters"
          >
            <FilterPanelHeader
              title="Filters"
              onClose={() => setIsMobileFiltersOpen(false)}
            />
            <FilterPanelBody
              filters={draftFilters}
              onChange={updateDraftFilter}
              includePrimaryFilters
            />
            <FilterPanelFooter
              onClear={() => setDraftFilters(initialFilters)}
              onApply={applyDraftFilters}
            />
          </div>
        </div>
      ) : null}
    </main>
  );
}

function DesignerGridSkeleton() {
  return (
    <div
      className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3"
      aria-label="Loading designers"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <Card key={index} interactive={false} className="p-4">
          <div className="aspect-[4/3] animate-pulse rounded-xl bg-primary/10" />
          <div className="mt-4 flex items-start justify-between gap-3">
            <div className="w-full">
              <div className="h-5 w-2/3 animate-pulse rounded bg-primary/10" />
              <div className="mt-3 h-4 w-1/2 animate-pulse rounded bg-primary/10" />
            </div>
            <div className="h-6 w-16 animate-pulse rounded-full bg-primary/10" />
          </div>
          <div className="mt-5 h-16 animate-pulse rounded-lg bg-primary/10" />
          <div className="mt-5 h-11 animate-pulse rounded-lg bg-primary/10" />
        </Card>
      ))}
    </div>
  );
}

interface FilterSelectProps {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}

function FilterSelect({ label, onChange, options, value }: FilterSelectProps) {
  return (
    <label className="relative block min-w-[180px]">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full appearance-none rounded-lg border border-primary/15 bg-white px-4 pr-10 text-sm font-semibold text-text-dark shadow-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
        aria-label={label}
      >
        <option value="">{label}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-dark/45"
      />
    </label>
  );
}

interface FilterPanelHeaderProps {
  title: string;
  onClose: () => void;
}

function FilterPanelHeader({ onClose, title }: FilterPanelHeaderProps) {
  return (
    <div className="flex items-center justify-between border-b border-primary/10 px-5 py-4">
      <h2 className="font-heading text-xl font-bold text-text-dark">{title}</h2>
      <button
        type="button"
        aria-label="Close filters"
        className="flex h-10 w-10 items-center justify-center rounded-lg bg-cream text-text-dark transition hover:text-primary"
        onClick={onClose}
      >
        <X aria-hidden="true" className="h-5 w-5" />
      </button>
    </div>
  );
}

interface FilterPanelBodyProps {
  filters: FilterState;
  includePrimaryFilters: boolean;
  onChange: (key: keyof FilterState, value: string) => void;
}

function FilterPanelBody({
  filters,
  includePrimaryFilters,
  onChange,
}: FilterPanelBodyProps) {
  return (
    <div className="grid flex-1 gap-5 overflow-y-auto px-5 py-5">
      {includePrimaryFilters ? (
        <>
          <FilterSelect
            label="Location/City"
            value={filters.location}
            options={locations}
            onChange={(value) => onChange("location", value)}
          />
          <FilterSelect
            label="Budget"
            value={filters.budget}
            options={budgetRanges}
            onChange={(value) => onChange("budget", value)}
          />
          <FilterSelect
            label="Style"
            value={filters.style}
            options={designStyles}
            onChange={(value) => onChange("style", value)}
          />
        </>
      ) : null}

      <label className="relative block">
        <span className="sr-only">Years of experience</span>
        <select
          value={filters.minExperience}
          onChange={(event) => onChange("minExperience", event.target.value)}
          className="h-11 w-full appearance-none rounded-lg border border-primary/15 bg-white px-4 pr-10 text-sm font-semibold text-text-dark shadow-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          aria-label="Years of experience"
        >
          {experienceOptions.map((option) => (
            <option key={option.label} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-dark/45"
        />
      </label>

      <FilterSelect
        label="Services offered"
        value={filters.service}
        options={serviceOptions}
        onChange={(value) => onChange("service", value)}
      />
    </div>
  );
}

interface FilterPanelFooterProps {
  onApply: () => void;
  onClear: () => void;
}

function FilterPanelFooter({ onApply, onClear }: FilterPanelFooterProps) {
  return (
    <div className="flex gap-3 border-t border-primary/10 px-5 py-4">
      <Button type="button" variant="secondary" className="w-full" onClick={onClear}>
        Clear
      </Button>
      <Button type="button" className="w-full" onClick={onApply}>
        Apply Filters
      </Button>
    </div>
  );
}
