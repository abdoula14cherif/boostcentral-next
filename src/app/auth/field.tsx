type FieldProps = {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  defaultValue?: string;
};

export function Field({
  label,
  name,
  type = "text",
  autoComplete,
  required = true,
  defaultValue,
}: FieldProps) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit">
      {label}
      <input
        name={name}
        type={type}
        autoComplete={autoComplete}
        required={required}
        defaultValue={defaultValue}
        className="rounded-lg border border-brume bg-white px-3.5 py-3 text-base text-nuit transition-colors placeholder:text-nuit/40 focus:border-cobalt focus:outline-none focus:ring-2 focus:ring-cobalt/20"
      />
    </label>
  );
}
