import { IconHome, IconSearch, IconSparkle, IconUser } from "@/components/icons";

export function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex justify-center pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2">
      <div className="mx-4 flex w-full max-w-lg items-center justify-around rounded-2xl border border-white/10 bg-surface-card/75 px-1 py-2 shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-xl">
        <NavIcon active label="Home" icon="home" />
        <NavIcon label="Search" icon="search" dim />
        <NavIcon label="Profile" icon="user" dim />
        <NavIcon label="AI" icon="sparkle" dim />
      </div>
    </nav>
  );
}

function NavIcon({
  label,
  icon,
  active,
  dim,
}: {
  label: string;
  icon: "home" | "search" | "user" | "sparkle";
  active?: boolean;
  dim?: boolean;
}) {
  return (
    <div
      className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[10px] font-medium ${
        active ? "text-white" : dim ? "text-muted/70" : "text-muted"
      }`}
    >
      <span
        className={`flex h-10 w-10 items-center justify-center rounded-xl ${
          active ? "bg-white/10 text-white" : ""
        }`}
      >
        {icon === "home" ? <IconHome /> : null}
        {icon === "search" ? <IconSearch /> : null}
        {icon === "user" ? <IconUser /> : null}
        {icon === "sparkle" ? <IconSparkle /> : null}
      </span>
      {label}
    </div>
  );
}
