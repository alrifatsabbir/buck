import type { Metadata } from "next";
import { BucketListApp } from "@/components/bucket-list-app";

export const metadata: Metadata = {
  title: "Your list",
  description: "Your private bucket list, saved on this device.",
};

export default function ConsolePage() {
  return <BucketListApp />;
}
