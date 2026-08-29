interface NameFieldProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function NameField({ value, onChange, disabled }: NameFieldProps) {
  return (
    <div>
      <label htmlFor="contributor-name" className="mb-1.5 block text-sm font-semibold text-green-950">
        Iyong Pangalan <span className="font-normal text-green-900/45">(opsyonal)</span>
      </label>
      <input
        id="contributor-name"
        type="text"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Hal. Juan Dela Cruz"
        maxLength={60}
        className="w-full rounded-2xl border border-brown-500/20 bg-paper px-4 py-3.5 text-base text-green-950 placeholder:text-green-900/35 focus:border-terracotta-500 focus:outline-none focus:ring-2 focus:ring-terracotta-500/25 disabled:opacity-60"
      />
      <p className="mt-1.5 text-xs text-green-900/45">
        Iwanang blangko para mag-upload nang anonymous — hindi kailangan ng account.
      </p>
    </div>
  );
}
