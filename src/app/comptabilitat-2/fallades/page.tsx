import type { Metadata } from "next";
import { SubjectFailed } from "@/components/subject-failed";
import { Study } from "../estudi/study";

export const metadata: Metadata = { title: "Fallades · Comptabilitat II" };

export default function FalladesPage() {
  return <SubjectFailed subject="c2" Practice={Study} />;
}
