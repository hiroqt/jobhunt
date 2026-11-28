import Link from "next/link";
import { Home01Icon as Home, Search01Icon as Search } from "hugeicons-react";
import { Mascot } from "@/components/brand/Mascot";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-10">
      <div className="flex max-w-md flex-col items-center gap-5 text-center">
        <Mascot state="thinking" size={132} />
        <div className="space-y-2">
          <h2 className="font-display text-[1.9rem] leading-tight text-foreground">We couldn't find that page.</h2>
          <p className="text-[15px] leading-relaxed text-muted-foreground">
            The link may be old, or the page has moved. Open the app, or see what sakto ka does.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <Link href="/app" className={buttonVariants({ variant: "default" })}>
            <Home className="h-4 w-4" /> Open the app
          </Link>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            <Search className="h-4 w-4" /> What is sakto ka?
          </Link>
        </div>
      </div>
    </main>
  );
}
