import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminPassword } from "@/lib/admin-auth";
import { getAdminDb } from "@/lib/firebase-admin";
import type { CallbackStatus } from "@/lib/types";

const callbackStatuses: CallbackStatus[] = ["new", "contacted"];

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

  try {
    const adminDb = getAdminDb();
    const snapshot = await adminDb
      .collection("callbackRequests")
      .orderBy("createdAt", "desc")
      .get();

    const callbacks = snapshot.docs.map((callbackDoc) => {
      const data = callbackDoc.data();

      return {
        id: callbackDoc.id,
        ...data,
        createdAt: serializeTimestamp(data.createdAt),
        contactedAt: serializeTimestamp(data.contactedAt),
      };
    });

    return NextResponse.json({ callbacks });
  } catch (error) {
    const details = getErrorDetails(error);
    console.error("Admin callbacks GET error:", details, error);
    return NextResponse.json(
      {
        error: "Unable to fetch callback requests right now.",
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
    status?: CallbackStatus;
  };

  if (!id || !status || !callbackStatuses.includes(status)) {
    return NextResponse.json(
      { error: "Callback id and valid status are required." },
      { status: 400 },
    );
  }

  try {
    const adminDb = getAdminDb();
    await adminDb.collection("callbackRequests").doc(id).update({
      status,
      contactedAt:
        status === "contacted" ? FieldValue.serverTimestamp() : FieldValue.delete(),
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    const details = getErrorDetails(error);
    console.error("Admin callbacks PATCH error:", details, error);
    return NextResponse.json(
      {
        error: "Unable to update callback request right now.",
        details,
      },
      { status: 500 },
    );
  }
}
