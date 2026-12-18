import { cn } from "@/lib/utils";

export default function Card({
  children,
  className,
  padded = true,
}: {
  children: React.ReactNode;
  className?: string;
  padded?: boolean;
}) {
  return (
    <div className={cn("rounded-2xl bg-white shadow-card", padded && "p-5 md:p-6", className)}>
      {children}
    </div>
  );
}
