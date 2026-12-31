import type { Metadata } from "next";
import { SubjectStats } from "@/components/subject-stats";

export const metadata: Metadata = { title: "El meu progrés · Estadística I" };

export default function EstadistiquesPage() {
  return <SubjectStats subject="est" />;
}
