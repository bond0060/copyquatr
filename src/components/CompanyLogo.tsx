export function CompanyLogo({
  letter,
  color,
  size = "lg",
}: {
  letter: string;
  color: string;
  size?: "xs" | "sm" | "md" | "lg";
}) {
  const dim =
    size === "lg"
      ? "h-14 w-14 text-xl rounded-2xl"
      : size === "md"
        ? "h-10 w-10 text-base rounded-2xl"
        : size === "sm"
          ? "h-8 w-8 text-xs rounded-2xl"
          : "h-7 w-7 text-[11px] rounded-xl";
  const isLightOnDark = color.toLowerCase() === "#000000";
  return (
    <div
      className={`flex shrink-0 items-center justify-center font-bold ${dim} ${
        isLightOnDark ? "text-white" : "text-white"
      }`}
      style={{ backgroundColor: color }}
      aria-hidden
    >
      {letter}
    </div>
  );
}
