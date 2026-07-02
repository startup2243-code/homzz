import Link from "next/link";
import { Home, SearchX } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-4 py-16 pb-28 text-text-dark sm:px-6 lg:px-8 lg:pb-16">
      <Card interactive={false} className="w-full max-w-xl p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
          <SearchX aria-hidden="true" className="h-8 w-8" />
        </div>
        <p className="mt-6 text-sm font-bold uppercase text-primary">404</p>
        <h1 className="mt-2 font-heading text-3xl font-bold sm:text-4xl">
          This Homzz page is not ready yet
        </h1>
        <p className="mt-3 leading-7 text-text-dark/65">
          The page you are looking for may have moved, or the designer profile
          may still be under review.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href="/">
            <Button leftIcon={<Home aria-hidden="true" className="h-4 w-4" />}>
              Go Home
            </Button>
          </Link>
          <Link href="/designers">
            <Button variant="secondary">Browse Designers</Button>
          </Link>
        </div>
      </Card>
    </main>
  );
}
