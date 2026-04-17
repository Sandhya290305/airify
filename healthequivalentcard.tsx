interface Equiv {
  label: string;
  description: string;
  icon: string;
  color: string;
}

interface Props {
  equiv: Equiv;
}

export default function HealthEquivalentCard({ equiv }: Props) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center gap-4">
      <div
        className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0"
        style={{ backgroundColor: equiv.color + '22', border: `1px solid ${equiv.color}44` }}
      >
        {equiv.icon}
      </div>
      <div>
        <div className="text-white font-semibold text-sm mb-0.5">Feels Like: {equiv.label}</div>
        <div className="text-slate-400 text-xs leading-snug">{equiv.description}</div>
      </div>
    </div>
  );
}
