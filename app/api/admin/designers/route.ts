import {
  FieldValue,
  Timestamp,
  type CollectionReference,
  type Query,
} from "firebase-admin/firestore";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminPassword } from "@/lib/admin-auth";
import { getAdminDb } from "@/lib/firebase-admin";
import type { DesignerStatus } from "@/lib/types";

const designerStatuses: DesignerStatus[] = ["pending", "approved", "rejected"];

function getErrorDetails(error: unknown) {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      code:
        "code" in error && typeof error.code === "string" ? error.code : undefined,
    };
  }

  return {
    message: String(error),
  };
}

function serializeTimestamp(value: unknown) {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }

  if (
    value &&
    typeof value === "object" &&
    "toDate" in value &&
    typeof value.toDate === "function"
  ) {
    return value.toDate().toISOString();
  }

  return null;
}

export async function GET(request: NextRequest) {
  const unauthorized = requireAdminPassword(request);

  if (unauthorized) {
    return unauthorized;
  }

  const requestedStatus = request.nextUrl.searchParams.get("status");

  try {
    const adminDb = getAdminDb();
    let designersQuery: CollectionReference | Query =
      adminDb.collection("designers");

    if (requestedStatus) {
      if (!designerStatuses.includes(requestedStatus as DesignerStatus)) {
        return NextResponse.json({ error: "Invalid designer status." }, { status: 400 });
      }

      designersQuery = designersQuery.where("status", "==", requestedStatus);
    }

    const snapshot = await designersQuery.orderBy("createdAt", "desc").get();
    const designers = snapshot.docs.map((designerDoc) => {
      const data = designerDoc.data();

      return {
        id: designerDoc.id,
        ...data,
        createdAt: serializeTimestamp(data.createdAt),
        approvedAt: serializeTimestamp(data.approvedAt),
        rejectedAt: serializeTimestamp(data.rejectedAt),
      };
    });

    return NextResponse.json({ designers });
  } catch (error) {
    const details = getErrorDetails(error);
    console.error("Admin designers GET error:", details, error);
    return NextResponse.json(
      {
        error: "Unable to fetch designers right now.",
        details,
      },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest) {
  const unauthorized = requireAdminPassword(request);

  if (unauthorized) {
    return unauthorized;
  }

  const { id, status } = (await request.json().catch(() => ({}))) as {
    id?: string;
    status?: DesignerStatus;
  };

  if (!id || !status || !designerStatuses.includes(status)) {
    return NextResponse.json(
      { error: "Designer id and valid status are required." },
      { status: 400 },
    );
  }

  try {
    const adminDb = getAdminDb();
    const updatePayload: Record<string, unknown> = { status };

    if (status === "approved") {
      updatePayload.approvedAt = FieldValue.serverTimestamp();
      updatePayload.rejectedAt = FieldValue.delete();
    }

    if (status === "rejected") {
      updatePayload.rejectedAt = FieldValue.serverTimestamp();
    }

    if (status === "pending") {
      updatePayload.approvedAt = FieldValue.delete();
      updatePayload.rejectedAt = FieldValue.delete();
    }

    await adminDb.collection("designers").doc(id).update(updatePayload);

    return NextResponse.json({ ok: true });
  } catch (error) {
    const details = getErrorDetails(error);
    console.error("Admin designers PATCH error:", details, error);
    return NextResponse.json(
      {
        error: "Unable to update designer status right now.",
        details,
      },
      { status: 500 },
    );
  }
}
