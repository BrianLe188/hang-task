import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

export async function getCroppedImage(
  imageSrc: string,
  pixelCrop: { x: number; y: number; width: number; height: number },
): Promise<Blob> {
  const image = await createImage(imageSrc);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;

  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height,
  );

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
    }, "image/jpeg");
  });
}

function createImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new window.Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = url;
  });
}

export function getStaticFilePath(path: string) {
  return `http://localhost:3001/${path}`;
}

export function objectToSearchParam(obj: Record<string, string>) {
  return Object.entries(obj)
    .map(([key, value]) => `${key} ${value}`)
    .join(",");
}

export function searchParamsToObject(param?: string | null) {
  if (!param) return {};
  return param.split(",").reduce(
    (prev, next) => {
      const [key, value] = next.trim().split(" ");
      prev[key] = value;
      return prev;
    },
    {} as Record<string, string>,
  );
}

export function searchParamsToArray(param?: string | null) {
  if (!param) return [];
  return param.split(",").map((item) => {
    const [key, value] = item.trim().split(" ");

    return { [key]: value };
  });
}

export function getFileExtension(filename: string) {
  const ext = filename.split(".").pop();
  return ext ? ext.toLowerCase() : "";
}
