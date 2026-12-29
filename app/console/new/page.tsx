import type { Metadata } from "next";
import { NewGoalForm } from "@/components/new-goal-form";

export const metadata: Metadata = {
  title: "New goal — Buck",
  description: "Add a new goal to your bucket list.",
};

export default function NewGoalPage() {
  return <NewGoalForm />;
}
