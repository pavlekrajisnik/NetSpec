import { useInView } from "@/hooks/use-in-view";
import { cn } from "@/utils";
import { type CSSProperties, Fragment, useRef } from "react";

type SplitTextProps = {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  className?: string;
  /** Kašnjenje prije prve riječi (ms). */
  delay?: number;
  /**
   * Ako se proslijedi, animacija kreće kad je true (npr. kad nestane uvodni ekran).
   * Ako se ne proslijedi, kreće kad naslov uđe u ekran.
   */
  play?: boolean;
};

/**
 * Naslov čije riječi izranjaju jedna za drugom ("maska").
 * Čitači ekrana dobijaju cijeli tekst preko aria-label, a isjeckane riječi su sakrivene od njih.
 */
export function SplitText({ text, as: Tag = "h2", className, delay = 0, play }: SplitTextProps) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { threshold: 0.3 });
  const active = play ?? inView;
  const words = text.split(" ");

  return (
    <Tag
      // ref je isti tip za sve oznake naslova
      ref={ref as never}
      aria-label={text}
      className={cn("ns-split", active && "is-in", className)}
      style={{ "--split-delay": `${delay}ms` } as CSSProperties}
    >
      {words.map((word, i) => (
        <Fragment key={`${word}-${i}`}>
          <span aria-hidden="true" className="ns-word">
            <span style={{ "--w": i } as CSSProperties}>{word}</span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
