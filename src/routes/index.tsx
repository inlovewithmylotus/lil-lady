import { createFileRoute } from "@tanstack/react-router";
import { ChristmasNote } from "@/components/note/christmas-note";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <ChristmasNote />;
}
