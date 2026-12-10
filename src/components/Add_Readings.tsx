import { useState } from "react";

const SLOTS = [
  { value: "morning", label: "Morning (fasting)" },
  { value: "after_breakfast", label: "After breakfast" },
  { value: "after_lunch", label: "After lunch" },
  { value: "after_dinner", label: "After dinner" },
];

const Add_Readings = () => {
  const today = new Date().toLocaleDateString("en-CA");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  const submitForm = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const form = e.currentTarget;
    const rawValue = (
      form.elements.namedItem("glucoseValue") as HTMLInputElement
    ).value.trim();

    const slot = (form.elements.namedItem("slot") as HTMLSelectElement).value;
    const date = (form.elements.namedItem("date") as HTMLInputElement).value;

    if (!rawValue) {
      setError("Please enter a glucose value.");
      return;
    }

    const num = Number(rawValue);
    if (!Number.isInteger(num) || num < 40 || num > 600) {
      setError("Value must be between 40 and 600 mg/dl.");
      return;
    }

    if (!date || date > today) {
      setError("Date cannot be in the future.");
      return;
    }

    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (!user?.id) {
      setError("Please log in again.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("http://localhost:3000/api/readings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, value: num, slot, date }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        // the backend sends the exact message (slot taken, 4 per day, etc.)
        setError(data.message || "Could not save the reading.");
        return;
      }

      setSuccess("Reading saved.");
      form.reset();
    } catch {
      setError("Could not reach the server.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full h-full flex flex-col p-4">
      <h1 className="text-[34px] font-semibold text-[#1d1d1f]">Add Readings</h1>
      <div className="flex-1 w-full bg-[#ffffff] mt-4 rounded-md">
        <form
          noValidate
          onSubmit={submitForm}
          className="w-1/4 h-full flex flex-col gap-4 p-4"
        >
          {error && (
            <div
              role="alert"
              className="rounded-lg bg-rose-50 p-3 text-[14px] text-rose-700 ring-1 ring-rose-600/20 ring-inset"
            >
              {error}
            </div>
          )}
          {success && (
            <div
              role="status"
              className="rounded-lg bg-green-50 p-3 text-[14px] text-green-700 ring-1 ring-green-600/20 ring-inset"
            >
              {success}
            </div>
          )}
          <div>
            <label
              htmlFor="glucose-value"
              className="mt-2 mb-1.5 block text-[14px] font-medium text-[#1d1d1f]"
            >
              Glucose Value
            </label>
            <input
              id="glucose-value"
              name="glucoseValue"
              type="number"
              required
              step="1"
              min={40}
              max={600}
              placeholder="Please Enter Your Glucose Value (mg/dl)"
              className="block h-10 w-full rounded-lg bg-[#fafafc] px-3 text-[17px] text-[#1d1d1f] outline-1 -outline-offset-1 outline-[#e0e0e0] placeholder:text-[#7a7a7a] hover:outline-[#d2d2d7] focus:outline-2 focus:-outline-offset-2 focus:outline-[#0071e3]"
            />
          </div>
          <div>
            <label
              htmlFor="time-slot"
              className="mt-2 mb-1.5 block text-[14px] font-medium text-[#1d1d1f]"
            >
              Time Slot
            </label>
            <div className="relative">
              <select
                id="time-slot"
                name="slot"
                defaultValue="morning"
                required
                className="block h-10 w-full appearance-none rounded-lg bg-[#fafafc] pr-10 pl-3 text-[17px] text-[#1d1d1f] outline-1 -outline-offset-1 outline-[#e0e0e0] hover:outline-[#d2d2d7] focus:outline-2 focus:-outline-offset-2 focus:outline-[#0071e3]"
              >
                {SLOTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>

              <svg
                className="pointer-events-none absolute inset-y-0 right-3 my-auto size-4 text-[#7a7a7a]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </div>
          </div>
          <div>
            <label
              htmlFor="date"
              className="mt-2 mb-1.5 block text-[14px] font-medium text-[#1d1d1f]"
            >
              Date
            </label>
            <input
              id="date"
              name="date"
              type="date"
              required
              max={today}
              defaultValue={today}
              className="block h-10 w-full rounded-lg bg-[#fafafc] px-3 text-[17px] text-[#1d1d1f] outline-1 -outline-offset-1 outline-[#e0e0e0] hover:outline-[#d2d2d7] focus:outline-2 focus:-outline-offset-2 focus:outline-[#0071e3]"
            />
          </div>
          <input
            type="submit"
            value={saving ? "Saving..." : "Save"}
            disabled={saving}
            className="w-40 h-10 rounded-md bg-[#0066cc] hover:bg-[#0071e3] text-[#ffffff] text-[17px] disabled:opacity-60 cursor-pointer"
          />
        </form>
      </div>
    </div>
  );
};

export default Add_Readings;
