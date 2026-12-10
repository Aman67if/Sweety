import { useState } from "react";
import AddReadings from "./components/Add_Readings";
import Reports from "./components/Reports";

const Dashboard = () => {
  const [activePage, setActivePage] = useState("add-readings");

  const currentPage = (page?: string) => {
    if(page === "add-readings") {
      return <AddReadings />
    }
    if(page === "reports") {
      return <Reports />
    }
  }
  return (
    <>
      <div className="h-screen w-screen flex">
        <section className="w-[17%] bg-[#ffffff] text-[#1d1d1f] p-6">
          <div>
            <h2 className="text-[21px] font-semibold text-[#1d1d1f]">Sweety</h2>
          </div>
          <div className="mt-8">
            <ul className="flex flex-col gap-2">
              <li onClick={() => setActivePage("add-readings")} className="bg-[#f5f5f7] hover:bg-[#d2d2d7] text-[#1d1d1f] text-[14px] p-2 rounded-md cursor-pointer">
                Add Readings
              </li>
              <li onClick={() => setActivePage("reports")} className="bg-[#f5f5f7] hover:bg-[#d2d2d7] text-[#1d1d1f] text-[14px] p-2 rounded-md cursor-pointer">
                Reports
              </li>
            </ul>
          </div>
        </section>
        <section className="w-[83%] bg-[#f5f5f7] text-[#1d1d1f]">
          {currentPage(activePage)}
        </section>
      </div>
    </>
  );
};

export default Dashboard;
