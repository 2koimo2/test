import TapeGallery from "@/components/home/TapeGallery";
import { listWorks } from "@/lib/data";

export default async function Home() {
  const works = await listWorks();

  return <TapeGallery works={works} />;
}
