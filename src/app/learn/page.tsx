import { Suspense } from "react";
import { LearnScreen } from "@/components/learn/LearnScreen";

export default function Page() {
  return (
    <Suspense>
      <LearnScreen />
    </Suspense>
  );
}
