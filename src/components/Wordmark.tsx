export default function Wordmark({
  size = "md",
  underline = false,
}: {
  size?: "sm" | "md" | "lg";
  underline?: boolean;
}) {
  const text =
    size === "lg" ? "text-4xl" : size === "sm" ? "text-lg" : "text-xl";
  return (
    <span className="inline-flex items-baseline gap-[0.5px] select-none">
      <span className={`display ${text} font-medium text-ink`}>Pen</span>
      <span
        className={`display ${text} font-medium text-accent ${
          underline ? "ink-underline" : ""
        }`}
      >
        mark
      </span>
    </span>
  );
}
