import { initials } from "@/lib/api";

export default function Avatar({
  url,
  nombre,
  apellidos,
  size = "w-10 h-10 text-sm",
}: {
  url?: string | null;
  nombre?: string;
  apellidos?: string;
  size?: string;
}) {
  if (url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={url}
        alt={`${nombre ?? ""} ${apellidos ?? ""}`.trim()}
        className={`${size} rounded-full object-cover shrink-0 ring-1 ring-emerald-200`}
      />
    );
  }
  return (
    <div
      className={`${size} rounded-full bg-emerald-100 text-[#065F46] font-bold flex items-center justify-center shrink-0 ring-1 ring-emerald-200`}
    >
      {initials(nombre, apellidos)}
    </div>
  );
}
