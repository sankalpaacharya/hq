import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";

export default function ToolWorkbench() {
  return (
    <section className="grid gap-10">
      <header className="grid gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="outline">Tooling UI</Badge>
          <Badge variant="secondary">Bun + shadcn</Badge>
        </div>
        <div className="grid gap-2">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Quick Actions Console
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
            A focused workspace for running fetches and provisioning directories
            with clean inputs and clear output previews.
          </p>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <Card className="border-border/60 bg-card/80 shadow-2xl shadow-black/20 backdrop-blur">
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="grid gap-2">
                <CardTitle>Fetch Webpage</CardTitle>
                <CardDescription>
                  Pull readable content from a list of URLs and highlight key
                  sections.
                </CardDescription>
              </div>
              <Badge>fetch_webpage</Badge>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="fetch-urls">Target URLs</Label>
              <Textarea
                id="fetch-urls"
                placeholder="https://example.com\nhttps://docs.example.com"
                rows={4}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="fetch-query">Query focus</Label>
              <Input
                id="fetch-query"
                placeholder="e.g. pricing table, contact info, summary"
              />
            </div>
            <Separator />
            <div className="grid gap-2 rounded-2xl border border-dashed border-border/70 bg-muted/30 px-4 py-3">
              <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Response preview
              </div>
              <p className="text-sm text-muted-foreground">
                Waiting for a URL list to render the first excerpt.
              </p>
            </div>
          </CardContent>
          <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
            <div className="text-xs text-muted-foreground">
              Output: main article content, metadata, and inline highlights.
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline">Clear</Button>
              <Button>Fetch content</Button>
            </div>
          </CardFooter>
        </Card>

        <Card className="border-border/60 bg-card/80 shadow-2xl shadow-black/20 backdrop-blur">
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="grid gap-2">
                <CardTitle>Create Directory</CardTitle>
                <CardDescription>
                  Provision a new workspace folder and keep the path consistent
                  across environments.
                </CardDescription>
              </div>
              <Badge>create_directory</Badge>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="dir-path">Directory path</Label>
              <Input
                id="dir-path"
                placeholder="/home/sanku/work/hq/new-workspace"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="dir-notes">Purpose note</Label>
              <Textarea
                id="dir-notes"
                placeholder="Optional note for the setup run..."
                rows={3}
              />
            </div>
            <Separator />
            <div className="grid gap-2 rounded-2xl border border-border/70 bg-muted/30 px-4 py-3">
              <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wide text-muted-foreground">
                <span>Directory preview</span>
                <Badge variant="outline">Ready</Badge>
              </div>
              <div className="rounded-xl bg-background/60 px-3 py-2 font-mono text-xs text-foreground/80">
                /home/sanku/work/hq/
                <span className="text-foreground">new-workspace</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Will create missing parent folders automatically.
              </p>
            </div>
          </CardContent>
          <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
            <div className="text-xs text-muted-foreground">
              Permissions: inherit from parent directory.
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline">Reset</Button>
              <Button>Create directory</Button>
            </div>
          </CardFooter>
        </Card>
      </div>
    </section>
  );
}
