import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Rachana Coffee" }] }),
  component: Index,
});

// The coffee site is plain HTML/CSS/JS in public/coffee.
function Index() {
  return <iframe src="/coffee/index.html" title="Rachana Coffee" style={{ border: 0, width: "100vw", height: "100vh", display: "block" }} />;
}
