import { brand } from "@/lib/content";

/**
 * The brand name set in two voices, matching the scene headings: the first
 * word in light wonky italic, the rest in heavy roman ("Cookie Heaven").
 */
export function Wordmark({ className = "" }: { className?: string }) {
  const [first, ...rest] = brand.name.split(" ");
  return (
    <span className={`wordmark whitespace-nowrap ${className}`}>
      <span className="soft">{first}</span>
      {rest.length > 0 && <> <span className="bold">{rest.join(" ")}</span></>}
    </span>
  );
}
