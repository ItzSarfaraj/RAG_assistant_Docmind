import { useEffect, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { Link } from "react-router-dom";

import { listPlans } from "../services/planService";
import PlanProgressChart from "../components/charts/PlanProgressChart";

function Progress() {
  const [plans, setPlans] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    listPlans(localStorage.getItem("token"))
      .then((data) => setPlans(data.plans.filter((p) => p.status !== "archived")))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="h-full w-full overflow-y-auto bg-[#F7F4EC]">
      <div className="mx-auto w-full max-w-3xl px-5 py-8 sm:px-8 sm:py-10">
        <h1 className="text-2xl font-semibold tracking-tight text-[#22201A]">Progress</h1>
        <p className="mt-1.5 text-xs text-[#8A8473]">How far you are in each study plan.</p>

        {error && <p className="mt-6 text-xs text-red-600">{error}</p>}

        {!plans && !error && (
          <div className="mt-8 flex items-center gap-2 text-xs text-[#8A8473]">
            <LoaderCircle size={15} className="animate-spin" /> Loading...
          </div>
        )}

        {plans?.length === 0 && (
          <p className="mt-8 text-xs text-[#8A8473]">
            No plans yet.{" "}
            <Link to="/plans" className="font-semibold text-[#8C5A19] underline">
              Create a study plan
            </Link>
          </p>
        )}

        {plans?.length > 0 && (
          <div className="mt-6">
            <PlanProgressChart plans={plans} />
          </div>
        )}

        <div className="mt-6 space-y-3">
          {plans?.map((plan) => (
            <Link
              key={plan._id}
              to={`/plans/${plan._id}`}
              className="block rounded-2xl border border-[#E6E1D3] bg-white p-5 transition hover:border-[#BD7B24]"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="truncate text-sm font-semibold text-[#22201A]">{plan.title}</h2>
                <span className="text-sm font-semibold text-[#8C5A19]">{plan.stats.percent}%</span>
              </div>
              <div
                role="progressbar"
                aria-label={`${plan.title} progress`}
                aria-valuenow={plan.stats.percent}
                aria-valuemin={0}
                aria-valuemax={100}
                className="mt-3 h-2 overflow-hidden rounded-full bg-[#F3EFE4]"
              >
                <div
                  className="h-full rounded-full bg-[#BD7B24]"
                  style={{ width: `${plan.stats.percent}%` }}
                />
              </div>
              <p className="mt-2 text-[11px] text-[#8A8473]">
                {plan.stats.done} of {plan.stats.total} tasks done
                {plan.stats.overdueTasks > 0 && (
                  <span className="text-red-600"> · {plan.stats.overdueTasks} overdue</span>
                )}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Progress;