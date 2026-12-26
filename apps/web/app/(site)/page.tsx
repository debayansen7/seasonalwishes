import Home from "@/components/home";
import { loadHomeLayout } from "@/lib/homeLayout.server";

export default async function Page() {
  return <Home layout={await loadHomeLayout()} />;
}
