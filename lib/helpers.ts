export const getImageUrl = (path?: string | null) => {
  if (!path) return "/images/default-avatar.png";

  if (path.startsWith("http") || path.startsWith("data:")) return path;

  let baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5005";

  baseUrl = baseUrl.replace(/\/$/, "");

  const cleanPath = path.startsWith("/") ? path : `/${path}`;

  return `${baseUrl}${cleanPath}`;
};