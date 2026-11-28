import type { Metadata } from "next";
import { Planner } from "@/components/Planner";

export const metadata: Metadata = { title: "Plan a walk · Trailnote" };

export default function PlanPage() {
  return <Planner />;
}
