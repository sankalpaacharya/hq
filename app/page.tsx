import WebsiteEditor from "../components/website-editor";

export default function Home() {
  return (
    <main className="h-screen w-screen bg-background text-foreground">
      <div className="h-full w-full">
        <WebsiteEditor />
      </div>
    </main>
  );
}
