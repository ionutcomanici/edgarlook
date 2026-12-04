import type { Metadata } from "next";
import { ProsePage } from "@/components/prose-page";
import { PRIVACY } from "@/content/pages";

export const metadata: Metadata = { title: PRIVACY.title, alternates: { canonical: "/privacy" } };
export default function Privacy() { return <ProsePage page={PRIVACY} />; }
