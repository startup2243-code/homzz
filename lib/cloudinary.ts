import type { PortfolioImage } from "@/lib/types";

export interface CloudinaryUploadResult extends PortfolioImage {
  originalFilename: string;
}

export function assertCloudinaryConfig() {
  if (
    !process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ||
    !process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET
  ) {
    throw new Error(
      "Cloudinary environment variables are missing. Fill .env.local before uploading images.",
    );
  }
}

export function uploadPortfolioImage(
  file: File,
  category: string,
  onProgress: (progress: number) => void,
) {
  assertCloudinaryConfig();

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
  const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset ?? "");
  formData.append("folder", "homzz/portfolio");

  return new Promise<CloudinaryUploadResult>((resolve, reject) => {
    const request = new XMLHttpRequest();

    request.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    request.onload = () => {
      try {
        const response = JSON.parse(request.responseText) as {
          secure_url?: string;
          original_filename?: string;
          error?: { message?: string };
        };

        if (request.status >= 200 && request.status < 300 && response.secure_url) {
          onProgress(100);
          resolve({
            url: response.secure_url,
            category,
            originalFilename: response.original_filename ?? file.name,
          });
          return;
        }

        reject(
          new Error(response.error?.message ?? "Cloudinary upload failed."),
        );
      } catch {
        reject(new Error("Cloudinary upload returned an invalid response."));
      }
    };

    request.onerror = () => {
      reject(new Error("Could not upload image. Please try again."));
    };

    request.open("POST", endpoint);
    request.send(formData);
  });
}
