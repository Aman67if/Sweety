import { useState } from "react";

const Add_Readings = () => {
  const today = new Date().toLocaleDateString("en-CA");
  const [error, setError] = useState("");

  const submitForm = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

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

    // After you load existing readings into state:
    // if (readingsForDate.length >= 4) { setError("You can add only 4 readings per day."); return; }
    // if (slotTaken) { setError(`You already have an ${slot} reading for this date.`); return; }

    // Then call your API, and if !response.ok:
    // const data = await response.json();
    // setError(data.message);
  };
  return (
    <div className="w-full h-full flex flex-col p-4">
      <h1 className="text-[34px] font-semibold text-[#1d1d1f]">Add Readings</h1>
      <div className="flex-1 w-full bg-[#ffffff] dark:bg-[#272729] mt-4 rounded-md">     
        <form noValidate onSubmit={submitForm} className="w-1/4 h-full flex flex-col gap-4 p-4">
          {error && (
            <div
              role="alert"
              className="rounded-lg bg-rose-50 p-3 text-[14px] text-rose-700 ring-1 ring-rose-600/20 ring-inset dark:bg-rose-500/10 dark:text-rose-400 dark:ring-rose-500/20"
            >
              {error}
            </div>
          )}
          <div>
            <label
              htmlFor="glucose-value"
              className="mt-2 mb-1.5 block text-[14px] font-medium text-[#1d1d1f] dark:text-[#ffffff]"
            >
              Glucose Value
            </label>
            <input
              id="glucose-value"
              name="glucoseValue"
              type="number"
              autoComplete="name"
              required
              step="1"
              min={40}
              max={600}
              placeholder="Please Enter Your Glucose Value (mg/dl)"
              className="block h-10 w-full rounded-lg bg-[#fafafc] px-3 text-[17px] text-[#1d1d1f] outline-1 -outline-offset-1 outline-[#e0e0e0] placeholder:text-[#7a7a7a] hover:outline-[#d2d2d7] focus:outline-2 focus:-outline-offset-2 focus:outline-[#0071e3] dark:bg-[#2a2a2c] dark:text-[#ffffff] dark:outline-[#333333] dark:placeholder:text-[#cccccc] dark:hover:outline-[#7a7a7a] dark:focus:outline-[#2997ff]"
            />
          </div>
          <div>
            <label
              htmlFor="time-slot"
              className="mt-2 mb-1.5 block text-[14px] font-medium text-[#1d1d1f] dark:text-[#ffffff]"
            >
              Time Slot
            </label>
            <div className="relative">
              <select
                id="time-slot"
                name="slot"
                defaultValue="Morning (fasting)"
                required
                className="block h-10 w-full appearance-none rounded-lg bg-[#fafafc] pr-10 pl-3 text-[17px] text-[#1d1d1f] outline-1 -outline-offset-1 outline-[#e0e0e0] hover:outline-[#d2d2d7] focus:outline-2 focus:-outline-offset-2 focus:outline-[#0071e3] dark:bg-[#2a2a2c] dark:text-[#ffffff] dark:outline-[#333333] dark:placeholder:text-[#cccccc] dark:hover:outline-[#7a7a7a] dark:focus:outline-[#2997ff]"
              >
                <option value="Morning (fasting)">Morning (fasting)</option>
                <option value="After breakfast">After breakfast</option>
                <option value="After lunch">After lunch</option>
                <option value="After dinner">After dinner</option>
              </select>

              <svg
                className="pointer-events-none absolute inset-y-0 right-3 my-auto size-4 text-[#7a7a7a] dark:text-[#cccccc]"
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
              className="mt-2 mb-1.5 block text-[14px] font-medium text-[#1d1d1f] dark:text-[#ffffff]"
            >
              Date
            </label>
            <input
              id="date"
              name="date"
              type="date"
              autoComplete="name"
              required
              max={today}
              defaultValue={today}
              placeholder="Please Select The Date"
              className="block h-10 w-full rounded-lg bg-[#fafafc] px-3 text-[17px] text-[#1d1d1f] outline-1 -outline-offset-1 outline-[#e0e0e0] placeholder:text-[#7a7a7a] hover:outline-[#d2d2d7] focus:outline-2 focus:-outline-offset-2 focus:outline-[#0071e3] dark:bg-[#2a2a2c] dark:text-[#ffffff] dark:outline-[#333333] dark:placeholder:text-[#cccccc] dark:hover:outline-[#7a7a7a] dark:focus:outline-[#2997ff]"
            />
          </div>
          <input
            type="submit"
            value="Save"
            className="w-40 h-10 rounded-md bg-[#0066cc] hover:bg-[#0071e3] text-[#ffffff] text-[17px]"
          />
        </form>
      </div>
    </div>
  );
};

export default Add_Readings;
