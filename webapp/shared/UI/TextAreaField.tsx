interface TextAreaFieldProps {
  label: string
  name: string
  value: string
  onChange: (name: string, value: string) => void
}

export function TextAreaField({
  label,
  name,
  value,
  onChange,
}: TextAreaFieldProps) {
  return (
    <div>
      <label className="block mb-2 text-sm font-medium text-gray-700">{label}</label>
      <textarea
        name={name}
        value={value}
        onChange={(e) => onChange(name, e.target.value)}
        rows={3}
        className="w-full px-4 py-3 bg-gray-100/80 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-colors text-gray-900 placeholder:text-gray-400 resize-none hover:border-gray-400"
      />
    </div>
  )
}

