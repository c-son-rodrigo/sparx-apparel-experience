import logo from "@/assets/sparx-logo.png.asset.json";
import { cn } from "@/lib/utils";

/** Uploaded logo, used unaltered. On dark surfaces it sits on a white chip so colours stay true. */
export function Logo({ className, onDark }: { className?: string; onDark?: boolean }) {
  const image = <img src={logo.url} alt="Sparx Apparels" width={738} height={240} className={cn("h-8 w-auto", className)} />;
  return onDark ? <span className="inline-flex rounded-full bg-background px-3 py-1">{image}</span> : image;
}
