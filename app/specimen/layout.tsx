import { notFound } from "next/navigation";

// Development specimens use a fictitious company with fake figures. They never exist in production.
export default function SpecimenLayout({ children }: { children: React.ReactNode }) {
  if (process.env.VERCEL_ENV === "production") notFound();
  return children;
}
