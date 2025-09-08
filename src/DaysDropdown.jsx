import { useState } from "react";

export default function DaysDropdown({ days, onChange }) {
  const [open, setOpen] = useState(false);
  const options = [
    { value: 1, label: "Today" },
    { value: 3, label: "3 Days" },
    { value: 7, label: "7 Days" },
    { value: 10, label: "10 Days" },
  ];

  const handleSelect = (value) => {
    onChange(value);
    setOpen(false);
  };

  return (
    <div className="relative inline-block text-left w-full sm:w-auto">
      <button
        onClick={() => setOpen(!open)}
        className="px-4 py-3 sm:py-2 rounded-xl bg-white/20 backdrop-blur-lg 
                   text-white font-semibold border border-white/10 
                   shadow-lg hover:bg-white/30 transition w-full sm:w-40 text-center"
      >
        {options.find((o) => o.value === days)?.label}
      </button>

      {open && (
        <ul className="absolute mt-2 w-full sm:w-40 rounded-xl shadow-2xl z-20 
                       bg-white/20 backdrop-blur-lg text-white border border-white/10 max-h-64 overflow-y-auto">
          {options.map((o) => (
            <li
              key={o.value}
              onClick={() => handleSelect(o.value)}
              className="p-3 cursor-pointer hover:bg-white/30 transition rounded-xl text-base sm:text-lg"
            >
              {o.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
