import type { Metadata } from "next";
import { SubjectFailed } from "@/components/subject-failed";
import { Study } from "../estudi/study";

export const metadata: Metadata = { title: "Fallades · Estadística I" };

export default function FalladesPage() {
  return <SubjectFailed subject="est" Practice={Study} />;
}
