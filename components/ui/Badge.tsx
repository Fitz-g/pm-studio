interface BadgeProps {
  label: string;
  variant: "active" | "archived" | "neutral";
}

const VARIANT_CLASSES: Record<BadgeProps["variant"], string> = {
  active: "bg-emerald-950 text-emerald-400 border border-emerald-800",
  archived: "bg-gray-900 text-gray-500 border border-gray-700",
  neutral: "bg-gray-800 text-gray-300 border border-gray-700",
};

export default function Badge({ label, variant }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${VARIANT_CLASSES[variant]}`}
    >
      {label}
    </span>
  );
}
