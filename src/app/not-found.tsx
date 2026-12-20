import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="page-width not-found">
      <span>404</span>
      <h1>Game over?</h1>
      <p>That page wandered out of the arcade.</p>
      <Button asChild>
        <Link href="/">Back to games</Link>
      </Button>
    </div>
  );
}
