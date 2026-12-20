import type { Metadata } from "next";

import { pageMetadata, webPageJsonLd } from "@/lib/metadata";
import { PageHero } from "@/components/PageHero";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { Section } from "@/components/ui/Section";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Button } from "@/components/ui/Button";
import { SCHOOL } from "@/lib/constants";
import { telHref } from "@/lib/links";

// Photos already published on the site before (public/images and the set that was live until
// 27 Nov 2026, kept in website-v2-removed-from-site-2026-11-27). Group, class, event and campus
// scenes only: no close-up portrait of a single child. Alt text says what is happening and never
// names a child. Files are resized copies in public/images/photos/.
const PATH = "/photos/";
const TITLE = "Photos";
const DESCRIPTION =
  "Photos of everyday life at Kids Planet School, Dhalpur, Kullu: classrooms, assemblies, events, sport, outings and the campus.";

type Photo = { file: string; w: number; h: number; alt: string };
type Group = { id: string; title: string; intro: string; photos: Photo[] };

const GROUPS: Group[] = [
  {
    id: "classrooms",
    title: "Classrooms and learning",
    intro: "Art, craft, stories, science and lessons outdoors.",
    photos: [
      { file: "class-art-display.jpg", w: 1600, h: 1200, alt: "Primary children in school blazers holding up their handprint paintings in a Kids Planet classroom, Kullu" },
      { file: "group-painting.jpg", w: 1280, h: 960, alt: "A teacher helping young children paint a group picture together at Kids Planet, Kullu" },
      { file: "circle-time.jpg", w: 1600, h: 901, alt: "Children sitting in a large circle for an activity in an open hall at Kids Planet, Kullu" },
      { file: "teacher-reading.jpg", w: 1019, h: 571, alt: "A teacher showing a picture card to Nursery children gathered around a table at Kids Planet, Kullu" },
      { file: "preschool-classroom.jpg", w: 720, h: 1280, alt: "Kindergarten children in yellow uniforms at their desks in a bright, decorated classroom at Kids Planet, Kullu" },
      { file: "paper-lanterns.jpg", w: 1600, h: 1200, alt: "Colourful paper lanterns made by children, set out beside small tea lights on a classroom desk at Kids Planet, Kullu" },
      { file: "craft-exhibition.jpg", w: 1280, h: 960, alt: "Children's craft work on display at a Kids Planet exhibition in Kullu: models, paper turtles and decorated plates" },
      { file: "science-exhibition.jpg", w: 750, h: 1000, alt: "Science and craft models set out on a table for an exhibition at Kids Planet, Kullu" },
      { file: "forest-learning.jpg", w: 1200, h: 900, alt: "Kindergarten children sitting in a circle among pine trees during an outdoor lesson with Kids Planet teachers, Kullu" },
      { file: "lawn-learning.jpg", w: 960, h: 720, alt: "Young children in yellow uniforms sitting in a circle on a lawn with their teacher on a Kids Planet outing, Kullu" },
    ],
  },
  {
    id: "events",
    title: "Assemblies and events",
    intro: "Mornings together, colour days, festivals, prize days and farewells.",
    photos: [
      { file: "assembly-prayer.jpg", w: 1600, h: 1200, alt: "Children standing in rows with folded hands for the morning prayer in the Kids Planet courtyard, Kullu" },
      { file: "yoga-day.jpg", w: 1600, h: 1200, alt: "Children doing a yoga stretch together in the school courtyard on Yoga Day at Kids Planet, Kullu" },
      { file: "courtyard-event.jpg", w: 1600, h: 1200, alt: "Young children dancing with their teachers at a celebration in the Kids Planet courtyard, Kullu" },
      { file: "blue-day.jpg", w: 1600, h: 1200, alt: "A class dressed in blue for Blue Day, standing in a line outside a Kids Planet classroom, Kullu" },
      { file: "pink-day-balloons.jpg", w: 1600, h: 1200, alt: "Kindergarten children in pink holding pink and blue balloons on a colour day at Kids Planet, Kullu" },
      { file: "holi-outdoor.jpg", w: 1600, h: 722, alt: "A teacher putting colour on children's cheeks to celebrate Holi at Kids Planet, Kullu" },
      { file: "school-fete.jpg", w: 1600, h: 901, alt: "Families, children and teachers sitting together under a canopy at the Kids Planet school fete, Kullu" },
      { file: "trophy-ceremony.jpg", w: 1600, h: 655, alt: "Students and teachers gathered around a trophy at a prize-giving in the Kids Planet hall, Kullu" },
      { file: "farewell-group.jpg", w: 1600, h: 655, alt: "Senior students with their teacher at the Class 8 farewell at Kids Planet, Kullu" },
      { file: "temple-visit.jpg", w: 1600, h: 1200, alt: "Older students and teachers sitting on the steps of a hill temple on a Kids Planet school outing in Kullu valley" },
    ],
  },
  {
    id: "sport-and-play",
    title: "Sport and play",
    intro: "Games, table tennis, basketball and days out.",
    photos: [
      { file: "basketball.jpg", w: 1200, h: 1600, alt: "Students practising basketball shots in the Kids Planet courtyard, Kullu" },
      { file: "table-tennis.jpg", w: 1200, h: 1600, alt: "Students playing table tennis in a hall at Kids Planet, Kullu" },
      { file: "climbing-frame.jpg", w: 899, h: 1600, alt: "A child climbing a tall frame with a rope net on an adventure activity day with Kids Planet, Kullu" },
      { file: "bouncy-castle.jpg", w: 1205, h: 1600, alt: "Young children coming down an inflatable slide at a Kids Planet fun day, Kullu" },
      { file: "park-trip.jpg", w: 1600, h: 718, alt: "Children and a teacher at a small red hut in a park on a Kids Planet trip, Kullu" },
      { file: "courtyard-play.jpg", w: 720, h: 960, alt: "Kindergarten children playing on rocking toys in the Kids Planet courtyard, Kullu" },
    ],
  },
  {
    id: "campus",
    title: "Campus and classes",
    intro: "The Gurubehar, Dhalpur campus, and a few class photos.",
    photos: [
      { file: "school-building.jpg", w: 1600, h: 1200, alt: "The Kids Planet School building and paved courtyard in Gurubehar, Dhalpur, Kullu" },
      { file: "morning-assembly.jpg", w: 1080, h: 608, alt: "The whole school lined up for morning assembly in front of the Kids Planet building, Dhalpur, Kullu" },
      { file: "class-group-primary.jpg", w: 1600, h: 1190, alt: "A primary class in green blazers with their teacher for the class photo among tall trees, Kullu" },
      { file: "class-group-lkg.jpg", w: 1600, h: 1190, alt: "The LKG class in yellow uniforms with their teachers for the class photo on a lawn, with the Kullu hills behind" },
    ],
  },
];

const COUNT = GROUPS.reduce((n, g) => n + g.photos.length, 0);

export const metadata: Metadata = pageMetadata({ path: PATH, title: TITLE, description: DESCRIPTION });

export default function PhotosPage() {
  let index = 0;
  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          path: PATH,
          name: `${TITLE} | Kids Planet School, Kullu`,
          description: DESCRIPTION,
        })}
      />
      <PageHero
        eyebrow="Photos"
        title="Life at Kids Planet"
        intro={`${COUNT} photos from ordinary days and special ones at Kids Planet School in Gurubehar, Dhalpur, Kullu.`}
      />
      <Breadcrumbs trail={[{ name: "Photos", path: PATH }]} />

      <Section tone="canvas" className="!py-10 md:!py-14">
        <p className="max-w-2xl text-sm leading-relaxed text-ink-soft">
          Photos are shared with families&rsquo; permission. To ask for a photo to be removed, call{" "}
          <a href={telHref} className="font-semibold text-primary underline underline-offset-4">
            {SCHOOL.phoneDisplay}
          </a>
          .
        </p>
        <nav aria-label="Photo sections" className="mt-5">
          <ul className="flex flex-wrap gap-2 text-sm">
            {GROUPS.map((g) => (
              <li key={g.id}>
                <a
                  href={`#${g.id}`}
                  className="inline-block rounded-full border border-line bg-surface px-3.5 py-1.5 text-ink-soft transition-colors hover:border-primary hover:text-primary"
                >
                  {g.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {GROUPS.map((g) => (
          <section key={g.id} id={g.id} aria-labelledby={`${g.id}-h`} className="scroll-mt-28 pt-12">
            <Eyebrow star>{g.title}</Eyebrow>
            <h2 id={`${g.id}-h`} className="mt-2 font-display text-2xl md:text-3xl">
              {g.intro}
            </h2>
            <ul className="mt-6 columns-1 gap-4 sm:columns-2 lg:columns-3">
              {g.photos.map((p) => {
                const eager = index++ < 3;
                return (
                  <li key={p.file} className="mb-4 break-inside-avoid">
                    <figure className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-card)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`/images/photos/${p.file}`}
                        alt={p.alt}
                        width={p.w}
                        height={p.h}
                        loading={eager ? "eager" : "lazy"}
                        decoding="async"
                        className="h-auto w-full"
                      />
                    </figure>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}

        <div className="mt-14 flex flex-wrap gap-3">
          <Button href="/admissions/#visit" size="md">
            Plan a visit
          </Button>
          <Button href={SCHOOL.social.facebook} external variant="secondary" size="md">
            More on Facebook
          </Button>
        </div>
      </Section>
    </>
  );
}
