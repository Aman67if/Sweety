import { useEffect, useState } from "react";

interface Reading {
  id: number | string;
  value: number;
  slot: string;
  date?: string;
}

interface ReportData {
  startDate: string;
  endDate: string;
  total: number;
  highest: number | null;
  lowest: number | null;
  average: number | null;
  readings: Reading[];
}

// backend slot -> label shown in the UI
const SLOT_LABELS: Record<string, string> = {
  morning: "Morning (fasting)",
  after_breakfast: "After breakfast",
  after_lunch: "After lunch",
  after_dinner: "After dinner",
};

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

// key is for the UI, page is what the backend expects
const reportDefs = [
  { key: "daily", page: "daily", title: "Daily" },
  { key: "mtd", page: "month-to-date", title: "Month-to-date" },
  { key: "monthly", page: "monthly", title: "Monthly" },
];

function formatReadableDate(dateStr: string) {
  const [year, month, day] = dateStr.split("-").map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

function formatRangeLabel(start: string, end: string) {
  if (start === end) return formatReadableDate(start);

  const [sYear, sMonth, sDay] = start.split("-").map(Number);
  const [eYear, eMonth, eDay] = end.split("-").map(Number);

  if (sYear === eYear) {
    return `${sDay} ${MONTHS[sMonth - 1]} \u2013 ${eDay} ${MONTHS[eMonth - 1]} ${eYear}`;
  }
  return `${formatReadableDate(start)} \u2013 ${formatReadableDate(end)}`;
}

const Reports = () => {
  const today = new Date().toLocaleDateString("en-CA");
  const [selectedDate, setSelectedDate] = useState(today);
  const [reportData, setReportData] = useState<Record<string, ReportData>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReports = async () => {
    setLoading(true);
    setError("");
    try {
      const user = JSON.parse(localStorage.getItem("user") || "null");
      if (!user?.id) throw new Error("Please log in again.");

      // one call per report, all at the same time
      const results = await Promise.all(
        reportDefs.map(async (def) => {
          const res = await fetch(
            `http://localhost:3000/api/reports?page=${def.page}&date=${selectedDate}&userId=${user.id}`,
          );
          if (!res.ok) {
            const body = await res.json().catch(() => ({}));
            throw new Error(body.message || "Could not load reports.");
          }
          return [def.key, await res.json()] as [string, ReportData];
        }),
      );

      setReportData(Object.fromEntries(results));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load reports.");
    } finally {
      setLoading(false);
    }
  };

  // refetch whenever the date changes
  useEffect(() => {
    fetchReports();
  }, [selectedDate]);

  // shape the data like the JSX expects
  const reports = reportDefs.map((def) => {
    const data = reportData[def.key];
    return {
      ...def,
      rangeLabel: data ? formatRangeLabel(data.startDate, data.endDate) : "",
      stats:
        data && data.total > 0
          ? {
              highest: data.highest,
              lowest: data.lowest,
              average: Number(data.average).toFixed(1),
              count: data.total,
            }
          : null,
      items: data?.readings ?? [],
    };
  });

  return (
    <div className="w-full h-full flex flex-col p-6 overflow-y-auto">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[34px] leading-[1.47] tracking-[-0.374px] font-semibold text-[#1d1d1f]">
            Reports
          </h1>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="report-date"
            className="text-[14px] leading-[1.29] tracking-[-0.224px] font-semibold text-[#1d1d1f]"
          >
            Selected date
          </label>
          <input
            id="report-date"
            type="date"
            max={today}
            value={selectedDate}
            onChange={(e) => {
              if (e.target.value) setSelectedDate(e.target.value);
            }}
            className="h-10 rounded-full bg-[#ffffff] border border-[#e0e0e0] px-5 text-[17px] text-[#1d1d1f] focus:outline-2 focus:outline-[#0071e3]"
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 flex items-center justify-between gap-4 rounded-[18px] bg-[#ffffff] border border-[#e0e0e0] p-6"
        >
          <p className="text-[17px] text-[#333333]">{error}</p>
          <button
            type="button"
            onClick={fetchReports}
            className="rounded-full bg-[#0066cc] px-[22px] py-[11px] text-[17px] text-[#ffffff] active:scale-95 focus-visible:outline-2 focus-visible:outline-[#0071e3] cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {reportDefs.map((item) => (
            <div
              key={item.key}
              className="rounded-[18px] bg-[#ffffff] border border-[#e0e0e0] p-6"
            >
              <p className="text-[21px] font-semibold text-[#1d1d1f]">{item.title}</p>
              <p className="mt-2 text-[14px] text-[#7a7a7a]">Loading readings...</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3 items-start">
          {reports.map((report) => (
            <article
              key={report.key}
              className="rounded-[18px] bg-[#ffffff] border border-[#e0e0e0] p-6"
            >
              <h2 className="text-[21px] leading-[1.19] tracking-[0.231px] font-semibold text-[#1d1d1f]">
                {report.title}
              </h2>
              <p className="mt-1 text-[14px] leading-[1.43] tracking-[-0.224px] text-[#7a7a7a]">
                {report.rangeLabel}
              </p>

              {!report.stats ? (
                <div className="mt-6 border-t border-[#f0f0f0] pt-5">
                  <p className="text-[17px] leading-[1.47] tracking-[-0.374px] text-[#333333]">
                    No readings recorded for this period.
                  </p>
                  <p className="mt-1 text-[14px] leading-[1.43] tracking-[-0.224px] text-[#7a7a7a]">
                    Add a reading or pick another date to see your summary.
                  </p>
                </div>
              ) : (
                <>
                  <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[#f0f0f0] pt-5">
                    <div>
                      <p className="text-[14px] leading-[1.29] tracking-[-0.224px] text-[#7a7a7a]">
                        Highest
                      </p>
                      <p className="mt-1 text-[28px] leading-[1.14] tracking-[0.196px] text-[#1d1d1f]">
                        {report.stats.highest}{" "}
                        <span className="text-[14px] text-[#7a7a7a]">mg/dl</span>
                      </p>
                    </div>
                    <div>
                      <p className="text-[14px] leading-[1.29] tracking-[-0.224px] text-[#7a7a7a]">
                        Lowest
                      </p>
                      <p className="mt-1 text-[28px] leading-[1.14] tracking-[0.196px] text-[#1d1d1f]">
                        {report.stats.lowest}{" "}
                        <span className="text-[14px] text-[#7a7a7a]">mg/dl</span>
                      </p>
                    </div>
                    <div>
                      <p className="text-[14px] leading-[1.29] tracking-[-0.224px] text-[#7a7a7a]">
                        Average
                      </p>
                      <p className="mt-1 text-[28px] leading-[1.14] tracking-[0.196px] text-[#1d1d1f]">
                        {report.stats.average}{" "}
                        <span className="text-[14px] text-[#7a7a7a]">mg/dl</span>
                      </p>
                    </div>
                    <div>
                      <p className="text-[14px] leading-[1.29] tracking-[-0.224px] text-[#7a7a7a]">
                        Readings
                      </p>
                      <p className="mt-1 text-[28px] leading-[1.14] tracking-[0.196px] text-[#1d1d1f]">
                        {report.stats.count}
                      </p>
                    </div>
                  </div>

                  {report.key === "daily" && (
                    <div className="mt-6 border-t border-[#f0f0f0] pt-4">
                      <p className="text-[14px] leading-[1.29] tracking-[-0.224px] font-semibold text-[#1d1d1f]">
                        Readings by slot
                      </p>
                      <ul className="mt-3 divide-y divide-[#f0f0f0]">
                        {report.items.map((item) => (
                          <li
                            key={item.id}
                            className="flex items-center justify-between py-2.5 text-[17px] leading-[1.47] tracking-[-0.374px]"
                          >
                            <span className="text-[#333333]">
                              {SLOT_LABELS[item.slot] ?? item.slot}
                            </span>
                            <span className="font-semibold text-[#1d1d1f]">
                              {item.value} mg/dl
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default Reports;