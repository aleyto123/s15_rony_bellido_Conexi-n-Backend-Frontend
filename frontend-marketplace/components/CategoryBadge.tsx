import { Headphones, Laptop, Layers, Settings, Watch } from "lucide-react";
import Link from "next/link";

const categoryStyles = {
  "Computación": { theme: "computacion", icon: Laptop },
  "Periféricos": { theme: "perifericos", icon: Settings },
  "Audio": { theme: "audio", icon: Headphones },
  "Wearables": { theme: "wearables", icon: Watch },
} as const;

export function categoryStyle(name: string) {
  return Object.hasOwn(categoryStyles, name)
    ? categoryStyles[name as keyof typeof categoryStyles]
    : { theme: "general", icon: Layers };
}

export default function CategoryBadge({ name, href }: { name: string; href?: string }) {
  const { theme, icon: Icon } = categoryStyle(name);
  const content = <><Icon size={15} aria-hidden="true" /><span>{name}</span></>;

  return href ? (
    <Link className="shop-category" data-theme={theme} href={href}>{content}</Link>
  ) : (
    <span className="shop-category" data-theme={theme}>{content}</span>
  );
}
