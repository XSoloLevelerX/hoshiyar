import type { Metadata } from "next";
import { DemoRunner } from "@/components/DemoRunner";

export const metadata: Metadata = { title: "Demo & accuracy · Hoshiyar" };

export default function DemoPage() {
  return <DemoRunner />;
}
