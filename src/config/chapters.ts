export type AspectBucket = "portrait" | "landscape" | "ultrawide";

export type WorldId =
  | "dawn"
  | "threshold"
  | "heritage-hall"
  | "courtyard"
  | "diorama"
  | "sadya"
  | "night";

export interface CameraKeyframe {
  position: [number, number, number];
  target: [number, number, number];
  fov?: number;
}

export interface ChapterDefinition {
  id: string;
  index: number;
  slug: string;
  title: string;
  navLabel: string;
  world: WorldId;
  scrollSpanVh: number;
  sticky: boolean;
  timeOfDay: [number, number];
  a11yLabel: string;
  posterPath: string;
  keyframes: Record<AspectBucket, [CameraKeyframe, CameraKeyframe]>;
}

export const CHAPTERS: readonly ChapterDefinition[] = [
  {
    id: "01-opening",
    index: 0,
    slug: "opening",
    title: "A Golden Welcome",
    navLabel: "Opening",
    world: "dawn",
    scrollSpanVh: 120,
    sticky: false,
    timeOfDay: [0.0, 0.08],
    a11yLabel: "Golden dawn sky above Kerala mist and floating jasmine petals",
    posterPath: "/posters/chapter-01.png",
    keyframes: {
      portrait: [
        { position: [0, 14, 34], target: [0, 5.5, 0], fov: 48 },
        { position: [0, 11, 28], target: [0, 4.5, 0], fov: 46 },
      ],
      landscape: [
        { position: [0, 12, 26], target: [0, 5, 0], fov: 42 },
        { position: [0, 9.5, 22], target: [0, 4.2, 0], fov: 40 },
      ],
      ultrawide: [
        { position: [0, 11.5, 24], target: [0, 4.8, 0], fov: 38 },
        { position: [0, 9, 20], target: [0, 4, 0], fov: 37 },
      ],
    },
  },
  {
    id: "02-arrival",
    index: 1,
    slug: "guruvayur-arrival",
    title: "The Guruvayur Arrival",
    navLabel: "Arrival",
    world: "dawn",
    scrollSpanVh: 160,
    sticky: true,
    timeOfDay: [0.08, 0.22],
    a11yLabel:
      "Illustrated exterior of a Kerala temple gateway with a lamp pillar and gold flagstaff",
    posterPath: "/posters/chapter-02.png",
    keyframes: {
      portrait: [
        { position: [0, 8.2, 25], target: [0, 4.6, 0], fov: 48 },
        { position: [0, 3.6, 17.5], target: [0, 4.1, 0], fov: 46 },
      ],
      landscape: [
        { position: [0, 7.2, 20.5], target: [0, 4.4, 0], fov: 42 },
        { position: [0, 3.1, 16.0], target: [0, 4.5, 0], fov: 42 },
      ],
      ultrawide: [
        { position: [0, 6.8, 20.5], target: [0, 4.4, 0], fov: 40 },
        { position: [0, 3.1, 16.5], target: [0, 4.6, 0], fov: 40 },
      ],
    },
  },
  {
    id: "03-threshold",
    index: 2,
    slug: "sacred-threshold",
    title: "The Sacred Threshold",
    navLabel: "Threshold",
    world: "threshold",
    scrollSpanVh: 160,
    sticky: true,
    timeOfDay: [0.22, 0.34],
    a11yLabel:
      "Timber entrance doors with hanging brass bells, nilavilakku lamp, nirapara, and jasmine garlands",
    posterPath: "/posters/chapter-03.png",
    keyframes: {
      portrait: [
        { position: [0, 2.2, 9.2], target: [0, 1.5, 0], fov: 46 },
        { position: [0, 1.85, 4.6], target: [0, 1.45, -1.5], fov: 44 },
      ],
      landscape: [
        { position: [0, 2.0, 7.4], target: [0, 1.45, 0], fov: 40 },
        { position: [0, 1.7, 3.6], target: [0, 1.4, -1.8], fov: 39 },
      ],
      ultrawide: [
        { position: [0, 1.95, 6.8], target: [0, 1.45, 0], fov: 36 },
        { position: [0, 1.68, 3.2], target: [0, 1.4, -1.8], fov: 35 },
      ],
    },
  },
  {
    id: "04-heritage-hall",
    index: 3,
    slug: "heritage-hall",
    title: "The Kerala Heritage Hall",
    navLabel: "Heritage Hall",
    world: "heritage-hall",
    scrollSpanVh: 170,
    sticky: true,
    timeOfDay: [0.34, 0.46],
    a11yLabel:
      "Timber nalukettu hall with carved pillars and sunlight shaft in the open nadumuttam courtyard",
    posterPath: "/posters/chapter-04.png",
    keyframes: {
      portrait: [
        { position: [0, 2.2, 9.0], target: [0, 1.6, -2.0], fov: 46 },
        { position: [0, 2.1, 2.5], target: [0, 1.5, -5.0], fov: 45 },
      ],
      landscape: [
        { position: [0, 2.1, 7.8], target: [0, 1.5, -2.0], fov: 40 },
        { position: [0, 2.0, 1.8], target: [0, 1.5, -5.2], fov: 39 },
      ],
      ultrawide: [
        { position: [0, 2.0, 7.2], target: [0, 1.5, -2.0], fov: 36 },
        { position: [0, 1.95, 1.4], target: [0, 1.45, -5.2], fov: 35 },
      ],
    },
  },
  {
    id: "05-our-story",
    index: 4,
    slug: "our-story",
    title: "Our Story",
    navLabel: "Our Story",
    world: "courtyard",
    scrollSpanVh: 180,
    sticky: true,
    timeOfDay: [0.46, 0.56],
    a11yLabel: "Sunlit courtyard with brass photo frames hanging on a jasmine garland",
    posterPath: "/posters/chapter-05.png",
    keyframes: {
      portrait: [
        { position: [-1.8, 2.3, 8.2], target: [0, 1.8, 0], fov: 46 },
        { position: [1.8, 2.3, 8.2], target: [0, 1.8, 0], fov: 46 },
      ],
      landscape: [
        { position: [-2.4, 2.1, 7.0], target: [0, 1.75, 0], fov: 40 },
        { position: [2.4, 2.1, 7.0], target: [0, 1.75, 0], fov: 40 },
      ],
      ultrawide: [
        { position: [-2.8, 2.0, 6.5], target: [0, 1.75, 0], fov: 36 },
        { position: [2.8, 2.0, 6.5], target: [0, 1.75, 0], fov: 36 },
      ],
    },
  },
  {
    id: "06-muhurtham",
    index: 5,
    slug: "muhurtham",
    title: "The Muhurtham",
    navLabel: "Muhurtham",
    world: "courtyard",
    scrollSpanVh: 170,
    sticky: true,
    timeOfDay: [0.56, 0.68],
    a11yLabel:
      "Tiered brass nilavilakku before an illustrative Kerala wedding mandapam in warm light",
    posterPath: "/posters/chapter-06.png",
    keyframes: {
      portrait: [
        { position: [0, 2.0, 6.8], target: [0, 1.5, 0], fov: 46 },
        { position: [0, 1.65, 5.1], target: [0, 1.45, 0], fov: 44 },
      ],
      landscape: [
        { position: [0, 1.85, 5.4], target: [0, 1.45, 0], fov: 40 },
        { position: [0, 1.55, 4.1], target: [0, 1.4, 0], fov: 38 },
      ],
      ultrawide: [
        { position: [0, 1.8, 5.0], target: [0, 1.45, 0], fov: 36 },
        { position: [0, 1.5, 3.8], target: [0, 1.4, 0], fov: 35 },
      ],
    },
  },
  {
    id: "07-celebrations",
    index: 6,
    slug: "celebrations",
    title: "The Wedding Celebrations",
    navLabel: "Celebrations",
    world: "courtyard",
    scrollSpanVh: 140,
    sticky: false,
    timeOfDay: [0.68, 0.74],
    a11yLabel: "Courtyard backdrop gently tinted by the active celebration card",
    posterPath: "/posters/chapter-07.png",
    keyframes: {
      portrait: [
        { position: [0, 2.8, 9.0], target: [0, 1.5, 0], fov: 46 },
        { position: [0.6, 2.7, 8.4], target: [0, 1.5, 0], fov: 46 },
      ],
      landscape: [
        { position: [0, 2.4, 7.6], target: [0, 1.4, 0], fov: 40 },
        { position: [0.8, 2.4, 7.2], target: [0, 1.4, 0], fov: 40 },
      ],
      ultrawide: [
        { position: [0, 2.3, 7.0], target: [0, 1.4, 0], fov: 36 },
        { position: [0.8, 2.3, 6.7], target: [0, 1.4, 0], fov: 36 },
      ],
    },
  },
  {
    id: "08-venue",
    index: 7,
    slug: "venue",
    title: "Guruvayur — The Venue",
    navLabel: "Venue",
    world: "diorama",
    scrollSpanVh: 140,
    sticky: true,
    timeOfDay: [0.74, 0.8],
    a11yLabel:
      "Rotatable brass tabletop diorama of a Kerala temple exterior and temple pond corner",
    posterPath: "/posters/chapter-08.png",
    keyframes: {
      portrait: [
        { position: [0, 3.2, 6.2], target: [0, 0.6, 0], fov: 45 },
        { position: [0, 2.8, 5.5], target: [0, 0.55, 0], fov: 44 },
      ],
      landscape: [
        { position: [1.5, 2.6, 5.0], target: [-0.8, 0.6, 0], fov: 39 },
        { position: [1.4, 2.4, 4.6], target: [-0.8, 0.55, 0], fov: 38 },
      ],
      ultrawide: [
        { position: [1.6, 2.5, 4.8], target: [-0.9, 0.6, 0], fov: 36 },
        { position: [1.5, 2.3, 4.4], target: [-0.9, 0.55, 0], fov: 35 },
      ],
    },
  },
  {
    id: "09-sadya",
    index: 8,
    slug: "sadya",
    title: "The Kerala Sadya",
    navLabel: "Sadya",
    world: "sadya",
    scrollSpanVh: 160,
    sticky: true,
    timeOfDay: [0.8, 0.86],
    a11yLabel:
      "Overhead view of a fresh banana leaf on a timber table ready for traditional Kerala Sadya dishes",
    posterPath: "/posters/chapter-09.png",
    keyframes: {
      portrait: [
        { position: [0, 3.3, 1.35], target: [0, 0, 0.28], fov: 48 },
        { position: [0, 2.95, 1.2], target: [0, 0, 0.28], fov: 46 },
      ],
      landscape: [
        { position: [0, 2.35, 1.35], target: [0, 0, 0.22], fov: 42 },
        { position: [0, 2.15, 1.15], target: [0, 0, 0.22], fov: 40 },
      ],
      ultrawide: [
        { position: [0, 2.25, 1.25], target: [0, 0, 0.22], fov: 38 },
        { position: [0, 2.05, 1.1], target: [0, 0, 0.22], fov: 36 },
      ],
    },
  },
  {
    id: "10-rsvp",
    index: 9,
    slug: "rsvp",
    title: "Your RSVP",
    navLabel: "RSVP",
    world: "night",
    scrollSpanVh: 140,
    sticky: false,
    timeOfDay: [0.86, 0.91],
    a11yLabel: "Warm lamp-lit alcove with a brass wax seal and guest-count oil lamps",
    posterPath: "/posters/chapter-10.png",
    keyframes: {
      portrait: [
        { position: [0, 2.3, 7.6], target: [0, 1.3, 0], fov: 46 },
        { position: [0, 2.0, 6.8], target: [0, 1.2, 0], fov: 45 },
      ],
      landscape: [
        { position: [-1.2, 2.1, 6.4], target: [0.7, 1.2, 0], fov: 40 },
        { position: [-1.1, 1.9, 5.8], target: [0.7, 1.15, 0], fov: 39 },
      ],
      ultrawide: [
        { position: [-1.4, 2.0, 6.0], target: [0.8, 1.2, 0], fov: 36 },
        { position: [-1.3, 1.85, 5.5], target: [0.8, 1.15, 0], fov: 35 },
      ],
    },
  },
  {
    id: "11-blessings",
    index: 10,
    slug: "blessings",
    title: "Shower Your Blessings",
    navLabel: "Blessings",
    world: "night",
    scrollSpanVh: 150,
    sticky: true,
    timeOfDay: [0.91, 0.96],
    a11yLabel:
      "Nighttime temple pond with stone steps, floating brass lamps, and falling jasmine petals",
    posterPath: "/posters/chapter-11.png",
    keyframes: {
      portrait: [
        { position: [0, 3.0, 9.0], target: [0, 0.5, -2.0], fov: 46 },
        { position: [0, 2.4, 7.5], target: [0, 0.3, -2.5], fov: 45 },
      ],
      landscape: [
        { position: [0, 2.7, 7.8], target: [0, 0.5, -2.0], fov: 40 },
        { position: [0, 2.1, 6.4], target: [0, 0.3, -2.4], fov: 39 },
      ],
      ultrawide: [
        { position: [0, 2.5, 7.2], target: [0, 0.5, -2.0], fov: 36 },
        { position: [0, 2.0, 6.0], target: [0, 0.3, -2.4], fov: 35 },
      ],
    },
  },
  {
    id: "12-finale",
    index: 11,
    slug: "finale",
    title: "A Thousand Lamps",
    navLabel: "Finale",
    world: "night",
    scrollSpanVh: 160,
    sticky: true,
    timeOfDay: [0.96, 1.0],
    a11yLabel:
      "Night courtyard illuminated by a vilakkumadam lamp wall, lit lamp pillar, and floor oil lamps",
    posterPath: "/posters/chapter-12.png",
    keyframes: {
      portrait: [
        { position: [0, 2.6, 10.5], target: [0, 1.8, -3.0], fov: 48 },
        { position: [0, 5.2, 13.5], target: [0, 2.2, -3.5], fov: 48 },
      ],
      landscape: [
        { position: [0, 2.3, 8.8], target: [0, 1.7, -3.0], fov: 40 },
        { position: [0, 4.4, 11.2], target: [0, 2.0, -3.5], fov: 41 },
      ],
      ultrawide: [
        { position: [0, 2.2, 8.2], target: [0, 1.7, -3.0], fov: 36 },
        { position: [0, 4.2, 10.5], target: [0, 2.0, -3.5], fov: 37 },
      ],
    },
  },
];

export function getChapterByIndex(index: number): ChapterDefinition {
  const clamped = Math.max(0, Math.min(CHAPTERS.length - 1, index));
  return CHAPTERS[clamped]!;
}

export function getChapterBySlug(slug: string): ChapterDefinition | undefined {
  return CHAPTERS.find((c) => c.slug === slug);
}
