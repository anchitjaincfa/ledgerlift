import { notFound } from "next/navigation";
import { DemoApp } from "../demo-app";
import { navigation, type DemoView } from "../fixtures";

export function generateStaticParams() {
  return navigation.filter((item) => item.view !== "dashboard").map((item) => ({ view: item.view }));
}

export default async function DemoViewPage({ params }: { params: Promise<{ view: string }> }) {
  const { view } = await params;
  const allowed = navigation.some((item) => item.view === view && item.view !== "dashboard");
  if (!allowed) notFound();
  return <DemoApp view={view as DemoView} />;
}
