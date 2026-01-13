import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold">Weavy Clone</h1>
        <p className="text-muted-foreground">LLM Workflow Builder</p>
        <Link href="/workflow">
          <Button size="lg">Open Workflow Editor</Button>
        </Link>
      </div>
    </div>
  );
}
