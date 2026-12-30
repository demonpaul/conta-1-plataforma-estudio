import type { Metadata } from "next";
import { SubjectStats } from "@/components/subject-stats";

export const metadata: Metadata = { title: "Estadístiques · Comptabilitat II" };

export default function EstadistiquesPage() {
  return <SubjectStats subject="c2" />;
}
