"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock3,
  LogOut,
  MapPin,
  Phone,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type {
  CallbackStatus,
  DesignerStatus,
  PortfolioImage,
} from "@/lib/types";

interface AdminDesigner {
  id: string;
  name: string;
  location: string;
  priceRange: string;
  yearsExperience: number;
  services: string[];
  portfolioImages: PortfolioImage[];
  status: DesignerStatus;
  createdAt: string | null;
  approvedAt?: string | null;
}

interface AdminCallbackRequest {
  id: string;
  designerId: string | null;
  name: string;
  phone: string;
  city: string;
  status: CallbackStatus;
  createdAt: string | null;
}

function formatDate(value?: string | null) {
  if (!value) {
    return "-";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

async function getAdminApiError(response: Response, fallback: string) {
  const data = (await response.json().catch(() => ({}))) as {
    error?: string;
    details?: {
      code?: string;
      message?: string;
      name?: string;
    };
  };

  const detailParts = [
    data.details?.name,
    data.details?.code,
    data.details?.message,
  ].filter(Boolean);

  return detailParts.length > 0
    ? `${data.error || fallback} (${detailParts.join(": ")})`
    : data.error || fallback;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [adminPassword, setAdminPassword] = useState("");
  const [pendingDesigners, setPendingDesigners] = useState<AdminDesigner[]>([]);
  const [approvedDesigners, setApprovedDesigners] = useState<AdminDesigner[]>([]);
  const [callbacks, setCallbacks] = useState<AdminCallbackRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionId, setActionId] = useState("");
  const [error, setError] = useState("");

  const adminHeaders = useMemo(
    () => ({
      "Content-Type": "application/json",
      "x-admin-password": adminPassword,
    }),
    [adminPassword],
  );

  const logout = useCallback(() => {
    localStorage.removeItem("homzz_admin");
    localStorage.removeItem("homzz_admin_password");
    router.replace("/admin");
  }, [router]);

  const handleUnauthorized = useCallback(
    (response: Response) => {
      if (response.status === 401) {
        logout();
        return true;
      }

      return false;
    },
    [logout],
  );

  const loadDashboardData = useCallback(
    async (password = adminPassword) => {
      if (!password) {
        return;
      }

      setIsLoading(true);
      setError("");

      try {
        const headers = { "x-admin-password": password };
        const [pendingResponse, approvedResponse, callbacksResponse] =
          await Promise.all([
            fetch("/api/admin/designers?status=pending", { headers }),
            fetch("/api/admin/designers?status=approved", { headers }),
            fetch("/api/admin/callbacks", { headers }),
          ]);

        if (
          handleUnauthorized(pendingResponse) ||
          handleUnauthorized(approvedResponse) ||
          handleUnauthorized(callbacksResponse)
        ) {
          return;
        }

        if (!pendingResponse.ok) {
          throw new Error(
            await getAdminApiError(
              pendingResponse,
              "Could not load pending designers.",
            ),
          );
        }

        if (!approvedResponse.ok) {
          throw new Error(
            await getAdminApiError(
              approvedResponse,
              "Could not load approved designers.",
            ),
          );
        }

        if (!callbacksResponse.ok) {
          throw new Error(
            await getAdminApiError(
              callbacksResponse,
              "Could not load callback requests.",
            ),
          );
        }

        const pendingData = (await pendingResponse.json()) as {
          designers: AdminDesigner[];
        };
        const approvedData = (await approvedResponse.json()) as {
          designers: AdminDesigner[];
        };
        const callbacksData = (await callbacksResponse.json()) as {
          callbacks: AdminCallbackRequest[];
        };

        setPendingDesigners(pendingData.designers);
        setApprovedDesigners(approvedData.designers);
        setCallbacks(callbacksData.callbacks);
      } catch (loadError) {
        console.error("Admin dashboard load error:", loadError);
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load admin dashboard data. Please try again.",
        );
      } finally {
        setIsLoading(false);
      }
    },
    [adminPassword, handleUnauthorized],
  );

  useEffect(() => {
    const isAdmin = localStorage.getItem("homzz_admin") === "true";
    const storedPassword = localStorage.getItem("homzz_admin_password") || "";

    if (!isAdmin || !storedPassword) {
      router.replace("/admin");
      return;
    }

    setAdminPassword(storedPassword);
    void loadDashboardData(storedPassword);
  }, [loadDashboardData, router]);

  async function updateDesignerStatus(id: string, status: DesignerStatus) {
    setActionId(`${id}-${status}`);
    setError("");

    try {
      const response = await fetch("/api/admin/designers", {
        method: "PATCH",
        headers: adminHeaders,
        body: JSON.stringify({ id, status }),
      });

      if (handleUnauthorized(response)) {
        return;
      }

      if (!response.ok) {
        throw new Error(
          await getAdminApiError(response, "Could not update designer status."),
        );
      }

      await loadDashboardData();
    } catch (updateError) {
      console.error("Admin designer update error:", updateError);
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Could not update designer status. Please try again.",
      );
    } finally {
      setActionId("");
    }
  }

  async function markCallbackContacted(id: string) {
    setActionId(`${id}-contacted`);
    setError("");

    try {
      const response = await fetch("/api/admin/callbacks", {
        method: "PATCH",
        headers: adminHeaders,
        body: JSON.stringify({ id, status: "contacted" }),
      });

      if (handleUnauthorized(response)) {
        return;
      }

      if (!response.ok) {
        throw new Error(
          await getAdminApiError(response, "Could not update callback request."),
        );
      }

      await loadDashboardData();
    } catch (updateError) {
      console.error("Admin callback update error:", updateError);
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Could not update callback request. Please try again.",
      );
    } finally {
      setActionId("");
    }
  }

  return (
    <main className="min-h-screen bg-cream px-4 pb-24 pt-6 text-text-dark sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col gap-4 rounded-2xl border border-primary/10 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-heading text-2xl font-bold text-primary">HOMZZ</p>
            <h1 className="mt-1 font-heading text-3xl font-bold">
              Admin Dashboard
            </h1>
            <p className="mt-2 text-sm text-text-dark/60">
              Review designers, manage approvals, and follow up on callbacks.
            </p>
          </div>
          <Button variant="secondary" leftIcon={<LogOut className="h-4 w-4" />} onClick={logout}>
            Logout
          </Button>
        </header>

        {error ? (
          <p className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            {error}
          </p>
        ) : null}

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-48 animate-pulse rounded-xl bg-white shadow-sm"
              />
            ))}
          </div>
        ) : (
          <div className="space-y-10">
            <section>
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-heading text-2xl font-bold">
                    Pending Designers
                  </h2>
                  <p className="text-sm text-text-dark/60">
                    {pendingDesigners.length} profiles waiting for review
                  </p>
                </div>
              </div>

              {pendingDesigners.length === 0 ? (
                <Card interactive={false}>
                  <p className="text-sm font-semibold text-text-dark/65">
                    No pending designers right now.
                  </p>
                </Card>
              ) : (
                <div className="grid gap-5 lg:grid-cols-2">
                  {pendingDesigners.map((designer) => (
                    <Card key={designer.id} className="p-5">
                      <div className="flex flex-col gap-4 sm:flex-row sm:justify-between">
                        <div>
                          <h3 className="font-heading text-xl font-bold">
                            {designer.name}
                          </h3>
                          <p className="mt-1 flex items-center gap-1 text-sm text-text-dark/60">
                            <MapPin aria-hidden="true" className="h-4 w-4" />
                            {designer.location}
                          </p>
                          <p className="mt-3 text-sm font-semibold text-text-dark/75">
                            {designer.priceRange} • {designer.yearsExperience} years experience
                          </p>
                        </div>
                        <span className="inline-flex h-fit items-center gap-2 rounded-full bg-accent/15 px-3 py-1 text-xs font-bold text-text-dark">
                          <Clock3 aria-hidden="true" className="h-4 w-4 text-accent" />
                          Pending
                        </span>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {designer.services.map((service) => (
                          <span
                            key={service}
                            className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"
                          >
                            {service}
                          </span>
                        ))}
                      </div>

                      <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
                        {designer.portfolioImages.length > 0 ? (
                          designer.portfolioImages.slice(0, 6).map((image) => (
                            <div
                              key={image.url}
                              className="h-16 w-20 shrink-0 rounded-lg bg-cover bg-center"
                              style={{ backgroundImage: `url(${image.url})` }}
                              role="img"
                              aria-label={`${designer.name} portfolio thumbnail`}
                            />
                          ))
                        ) : (
                          <p className="text-sm text-text-dark/55">
                            No portfolio images uploaded.
                          </p>
                        )}
                      </div>

                      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                        <Button
                          className="w-full"
                          leftIcon={<CheckCircle2 className="h-4 w-4" />}
                          isLoading={actionId === `${designer.id}-approved`}
                          onClick={() => updateDesignerStatus(designer.id, "approved")}
                        >
                          Approve
                        </Button>
                        <Button
                          variant="secondary"
                          className="w-full border-red-600 text-red-700 hover:bg-red-50"
                          leftIcon={<XCircle className="h-4 w-4" />}
                          isLoading={actionId === `${designer.id}-rejected`}
                          onClick={() => updateDesignerStatus(designer.id, "rejected")}
                        >
                          Reject
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </section>

            <section>
              <h2 className="mb-5 font-heading text-2xl font-bold">
                Approved Designers
              </h2>
              <div className="overflow-hidden rounded-xl border border-primary/10 bg-white shadow-sm">
                <div className="hidden grid-cols-[1.2fr_1fr_0.8fr_0.6fr] gap-4 border-b border-primary/10 bg-cream-light px-4 py-3 text-sm font-bold md:grid">
                  <span>Name</span>
                  <span>Location</span>
                  <span>Date approved</span>
                  <span>Action</span>
                </div>
                {approvedDesigners.length === 0 ? (
                  <p className="px-4 py-5 text-sm text-text-dark/60">
                    No approved designers yet.
                  </p>
                ) : (
                  approvedDesigners.map((designer) => (
                    <div
                      key={designer.id}
                      className="grid gap-3 border-b border-primary/10 px-4 py-4 text-sm last:border-b-0 md:grid-cols-[1.2fr_1fr_0.8fr_0.6fr] md:items-center"
                    >
                      <span className="font-semibold">{designer.name}</span>
                      <span className="text-text-dark/65">{designer.location}</span>
                      <span className="text-text-dark/65">
                        {formatDate(designer.approvedAt || designer.createdAt)}
                      </span>
                      <Button
                        size="sm"
                        variant="secondary"
                        leftIcon={<RotateCcw className="h-4 w-4" />}
                        isLoading={actionId === `${designer.id}-pending`}
                        onClick={() => updateDesignerStatus(designer.id, "pending")}
                      >
                        Revoke
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </section>

            <section>
              <h2 className="mb-5 font-heading text-2xl font-bold">
                Callback Requests
              </h2>
              <div className="overflow-hidden rounded-xl border border-primary/10 bg-white shadow-sm">
                <div className="hidden grid-cols-[1fr_0.9fr_0.8fr_1fr_0.7fr_0.9fr_0.9fr] gap-4 border-b border-primary/10 bg-cream-light px-4 py-3 text-sm font-bold xl:grid">
                  <span>Name</span>
                  <span>Phone</span>
                  <span>City</span>
                  <span>Designer ID</span>
                  <span>Status</span>
                  <span>Created</span>
                  <span>Action</span>
                </div>
                {callbacks.length === 0 ? (
                  <p className="px-4 py-5 text-sm text-text-dark/60">
                    No callback requests yet.
                  </p>
                ) : (
                  callbacks.map((callback) => (
                    <div
                      key={callback.id}
                      className="grid gap-3 border-b border-primary/10 px-4 py-4 text-sm last:border-b-0 xl:grid-cols-[1fr_0.9fr_0.8fr_1fr_0.7fr_0.9fr_0.9fr] xl:items-center"
                    >
                      <span className="font-semibold">{callback.name}</span>
                      <a
                        href={`tel:${callback.phone}`}
                        className="inline-flex items-center gap-1 text-primary"
                      >
                        <Phone aria-hidden="true" className="h-4 w-4" />
                        {callback.phone}
                      </a>
                      <span>{callback.city}</span>
                      <span className="break-all text-text-dark/60">
                        {callback.designerId || "-"}
                      </span>
                      <span className="font-semibold capitalize">
                        {callback.status}
                      </span>
                      <span className="text-text-dark/65">
                        {formatDate(callback.createdAt)}
                      </span>
                      {callback.status === "contacted" ? (
                        <span className="font-semibold text-primary">Done</span>
                      ) : (
                        <Button
                          size="sm"
                          variant="secondary"
                          isLoading={actionId === `${callback.id}-contacted`}
                          onClick={() => markCallbackContacted(callback.id)}
                        >
                          Mark as Contacted
                        </Button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
