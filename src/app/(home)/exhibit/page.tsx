import type { Metadata } from "next";
import PosterStack from "@/components/exhibit/PosterStack";
import { listExhibitions } from "@/lib/data";

export const metadata: Metadata = { title: "전시" };

export default async function ExhibitPage() {
  const exhibitions = await listExhibitions();

  return <PosterStack exhibitions={exhibitions} />;
}
