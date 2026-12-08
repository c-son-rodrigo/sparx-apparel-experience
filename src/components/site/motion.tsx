import { motion, useReducedMotion, type HTMLMotionProps } from "framer-motion";
import type { ReactNode } from "react";

export const ease = [0.22, 1, 0.36, 1] as const;

export function Reveal({ children, delay = 0, y = 20, ...rest }: { children: ReactNode; delay?: number; y?: number } & HTMLMotionProps<"div">) {
  const reduce = useReducedMotion();
  return (
    <motion.div initial={{ opacity: 0, y: reduce ? 0 : y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.8, ease, delay }} {...rest}>
      {children}
    </motion.div>
  );
}

/** Word-by-word masked headline reveal. */
export function SplitHeading({ text, as: Tag = "h2", className, delay = 0 }: { text: string; as?: "h1" | "h2" | "h3"; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  return (
    <Tag className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          <motion.span className="inline-block" initial={{ y: reduce ? 0 : "110%", opacity: reduce ? 0 : 1 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.9, ease, delay: delay + i * 0.06 }}>
            {w}&nbsp;
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

export function RevealImage({ src, srcSet, alt, className, sizes = "100vw" }: { src: string; srcSet?: string; alt: string; className?: string; sizes?: string }) {
  const reduce = useReducedMotion();
  return (
    <div className={`overflow-hidden bg-muted ${className ?? ""}`}>
      <motion.img src={src} srcSet={srcSet} sizes={sizes} alt={alt} loading="lazy" decoding="async" className="h-full w-full object-cover"
        initial={{ scale: reduce ? 1 : 1.12, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 1.2, ease }} />
    </div>
  );
}
