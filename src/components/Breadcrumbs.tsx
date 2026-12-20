import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { breadcrumbJsonLd, type Crumb } from "@/lib/metadata";
import { Container } from "./ui/Container";
import { JsonLd } from "./JsonLd";

/**
 * Small visible breadcrumb under the page hero, plus the matching BreadcrumbList JSON-LD built
 * from the same list, so markup and page cannot drift. `trail` excludes Home (always first);
 * the last item is the current page.
 */
export function Breadcrumbs({ trail }: { trail: Crumb[] }) {
  const all: Crumb[] = [{ name: "Home", path: "/" }, ...trail];
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(trail)} />
      <nav aria-label="Breadcrumb" className="no-print border-b border-line bg-canvas">
        <Container>
          <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 py-2.5 text-xs text-ink-soft sm:text-sm">
            {all.map((c, i) => {
              const last = i === all.length - 1;
              return (
                <li key={c.path} className="flex items-center gap-1.5">
                  {i > 0 && <ChevronRight aria-hidden size={13} strokeWidth={2} className="text-ink-soft/60" />}
                  {last ? (
                    <span aria-current="page" className="font-medium text-ink">
                      {c.name}
                    </span>
                  ) : (
                    <Link href={c.path} className="hover:text-primary hover:underline underline-offset-4">
                      {c.name}
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        </Container>
      </nav>
    </>
  );
}
