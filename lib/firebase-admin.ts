import {
  cert,
  getApps,
  initializeApp,
  type ServiceAccount,
} from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

type RawServiceAccount = {
  client_email?: string;
  clientEmail?: string;
  private_key?: string;
  privateKey?: string;
  project_id?: string;
  projectId?: string;
};

function getErrorDetails(error: unknown) {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
    };
  }

  return {
    message: String(error),
  };
}

function parseServiceAccountJson(rawServiceAccount: string): RawServiceAccount {
  const trimmedServiceAccount = rawServiceAccount.trim();
  const parsed = JSON.parse(trimmedServiceAccount) as RawServiceAccount | string;

  if (typeof parsed === "string") {
    return JSON.parse(parsed) as RawServiceAccount;
  }

  return parsed;
}

function getServiceAccount() {
  const rawServiceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

  if (!rawServiceAccount) {
    console.error("Firebase Admin initialization error: missing env", {
      hasServiceAccountJson: false,
    });
    throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON is not configured.");
  }

  let parsedServiceAccount: RawServiceAccount;

  try {
    parsedServiceAccount = parseServiceAccountJson(rawServiceAccount);
  } catch (error) {
    console.error("Firebase Admin service account JSON parse error:", {
      ...getErrorDetails(error),
      envLength: rawServiceAccount.length,
      startsWith: rawServiceAccount.trim().slice(0, 20),
      endsWith: rawServiceAccount.trim().slice(-20),
    });

    throw new Error(
      "FIREBASE_SERVICE_ACCOUNT_JSON could not be parsed. Use the full service account JSON on one line, or wrap it in quotes with escaped newlines in private_key.",
    );
  }

  const serviceAccount: ServiceAccount = {
    clientEmail:
      parsedServiceAccount.clientEmail || parsedServiceAccount.client_email,
    privateKey:
      parsedServiceAccount.privateKey || parsedServiceAccount.private_key,
    projectId: parsedServiceAccount.projectId || parsedServiceAccount.project_id,
  };

  if (serviceAccount.privateKey) {
    serviceAccount.privateKey = serviceAccount.privateKey.replace(/\\n/g, "\n");
  }

  const diagnostics = {
    hasProjectId: Boolean(serviceAccount.projectId),
    hasClientEmail: Boolean(serviceAccount.clientEmail),
    hasPrivateKey: Boolean(serviceAccount.privateKey),
    privateKeyHasBeginMarker: Boolean(
      serviceAccount.privateKey?.includes("-----BEGIN PRIVATE KEY-----"),
    ),
    privateKeyHasEscapedNewlines: Boolean(
      serviceAccount.privateKey?.includes("\\n"),
    ),
    privateKeyHasRealNewlines: Boolean(serviceAccount.privateKey?.includes("\n")),
  };

  if (
    !serviceAccount.projectId ||
    !serviceAccount.clientEmail ||
    !serviceAccount.privateKey
  ) {
    console.error("Firebase Admin service account is missing required fields:", {
      ...diagnostics,
      envLength: rawServiceAccount.length,
    });

    throw new Error(
      "FIREBASE_SERVICE_ACCOUNT_JSON is missing project_id/projectId, client_email/clientEmail, or private_key/privateKey.",
    );
  }

  console.info("Firebase Admin service account parsed:", diagnostics);

  return serviceAccount;
}

export function getAdminDb() {
  try {
    const adminApp =
      getApps().length > 0
        ? getApps()[0]
        : initializeApp({
            credential: cert(getServiceAccount()),
          });

    return getFirestore(adminApp);
  } catch (error) {
    console.error("Firebase Admin initialization failed:", getErrorDetails(error));
    throw error;
  }
}
