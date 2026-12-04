import type { Metadata } from "next";
import { ProsePage } from "@/components/prose-page";
import { TERMS } from "@/content/pages";

export const metadata: Metadata = { title: TERMS.title, alternates: { canonical: "/terms" } };
export default function Terms() { return <ProsePage page={TERMS} />; }
