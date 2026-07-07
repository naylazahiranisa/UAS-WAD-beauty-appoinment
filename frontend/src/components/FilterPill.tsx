export default function FilterPill({
  label, active, onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-5 py-2 rounded-full text-sm font-medium transition-colors ${
        active
          ? 'bg-primary-medium text-primary-deep'
          : 'bg-white text-text-muted border border-border-light hover:border-primary-deep hover:text-[#bc95c4]'
      }`}
    >
      {label}
    </button>
  );
}
