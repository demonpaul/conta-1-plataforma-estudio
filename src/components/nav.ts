export interface NavItem {
  href: string;
  label: string;
  ready: boolean;
}

export const NAV: readonly NavItem[] = [
  { href: "/", label: "Inici", ready: true },
  { href: "/classificacio", label: "Classificació", ready: true },
  { href: "/estudi", label: "Estudi", ready: false },
  { href: "/examen", label: "Examen", ready: false },
  { href: "/fallades", label: "Fallades", ready: false },
  { href: "/teoria", label: "Teoria", ready: false },
  { href: "/estadistiques", label: "Estadístiques", ready: false },
];
