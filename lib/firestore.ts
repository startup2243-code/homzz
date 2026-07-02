import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  type QueryConstraint,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { assertFirebaseConfig, db } from "@/lib/firebase";
import type {
  CallbackRequestInput,
  CreateDesignerInput,
  Designer,
} from "@/lib/types";

function mapDesignerDoc(id: string, data: Record<string, unknown>): Designer {
  return {
    id,
    name: String(data.name ?? ""),
    email: String(data.email ?? ""),
    phone: String(data.phone ?? ""),
    location: String(data.location ?? ""),
    bio: String(data.bio ?? ""),
    yearsExperience: Number(data.yearsExperience ?? 0),
    priceRange: String(data.priceRange ?? ""),
    services: Array.isArray(data.services) ? data.services.map(String) : [],
    style: String(data.style ?? ""),
    status:
      data.status === "pending" || data.status === "rejected"
        ? data.status
        : "approved",
    rating: Number(data.rating ?? 0),
    reviewCount: Number(data.reviewCount ?? 0),
    portfolioImages: Array.isArray(data.portfolioImages)
      ? data.portfolioImages
          .filter(
            (item): item is { url: unknown; category?: unknown } =>
              typeof item === "object" && item !== null && "url" in item,
          )
          .map((item) => ({
            url: String(item.url),
            category: String(item.category ?? "Other"),
          }))
      : [],
    createdAt:
      data.createdAt && typeof data.createdAt === "object"
        ? (data.createdAt as Designer["createdAt"])
        : null,
  };
}

export async function getApprovedDesigners(maxResults?: number) {
  assertFirebaseConfig();

  const queryConstraints: QueryConstraint[] = [
    where("status", "==", "approved"),
    orderBy("createdAt", "desc"),
  ];

  if (maxResults) {
    queryConstraints.push(limit(maxResults));
  }

  const designersQuery = query(collection(db, "designers"), ...queryConstraints);
  const snapshot = await getDocs(designersQuery);

  return snapshot.docs.map((designerDoc) =>
    mapDesignerDoc(designerDoc.id, designerDoc.data()),
  );
}

export async function getApprovedDesignerById(id: string) {
  assertFirebaseConfig();

  const designerSnapshot = await getDoc(doc(db, "designers", id));

  if (!designerSnapshot.exists()) {
    return null;
  }

  const designer = mapDesignerDoc(designerSnapshot.id, designerSnapshot.data());

  return designer.status === "approved" ? designer : null;
}

export async function getDesignerPreviewById(id: string) {
  assertFirebaseConfig();

  const designerSnapshot = await getDoc(doc(db, "designers", id));

  if (!designerSnapshot.exists()) {
    return null;
  }

  return mapDesignerDoc(designerSnapshot.id, designerSnapshot.data());
}

export async function createDesigner(input: CreateDesignerInput) {
  assertFirebaseConfig();

  const designerPayload = {
    ...input,
    status: "pending",
    rating: 0,
    reviewCount: 0,
    createdAt: serverTimestamp(),
  };

  console.log("Firestore designers create payload", designerPayload);

  const designerRef = await addDoc(collection(db, "designers"), designerPayload);

  return designerRef.id;
}

export async function createCallbackRequest(input: CallbackRequestInput) {
  assertFirebaseConfig();

  await addDoc(collection(db, "callbackRequests"), {
    ...input,
    status: "new",
    createdAt: serverTimestamp(),
  });
}
