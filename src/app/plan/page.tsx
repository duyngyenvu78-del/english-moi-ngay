import { Suspense } from "react";
import { PlanScreen } from "@/components/plan/PlanScreen";

export default function Page() {
  return (
    <Suspense>
      <PlanScreen />
    </Suspense>
  );
}
