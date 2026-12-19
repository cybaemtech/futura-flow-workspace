import { createFileRoute } from "@tanstack/react-router";
import WorkspaceApp from "@/components/workspace-app";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FUTURA-it | Business Automation" },
      { name: "description", content: "A connected business workspace for marketing, relationships, sales and customer growth." },
      { property: "og:title", content: "FUTURA-it | Business Automation" },
      { property: "og:description", content: "A connected business workspace for marketing, relationships, sales and customer growth." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

// IMPORTANT: Replace this placeholder. See ./README.md for routing conventions.
function Index() {
  return <WorkspaceApp />;
}
