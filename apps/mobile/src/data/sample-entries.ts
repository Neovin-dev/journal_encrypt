import type { Entry } from "@/types/entry";

export const entries: Entry[] = [
  {
    id: "1",
    title: "whatever 1 ",
    body: "whatever works works",
    createdAt: new Date(),
  },
  {
    id: "2",
    title: "whatever 2 ",
    body: "whatever works works",
    createdAt: new Date(
      new Date().getFullYear(),
      new Date().getMonth(),
      new Date().getDate() - 1,
      19,
      20,
    ),
  },
  {
    id: "3",
    title: "whatever3 ",
    body: "whatever works works",
    createdAt: new Date(2026, 11, 25, 19, 20),
  },
  {
    id: "4",
    title: "whatever 4 ",
    body: "whatever works works",
    createdAt: new Date(2026, 11, 25, 19, 20),
  },
  {
    id: "5",
    title: "whatever5 ",
    body: "whatever works works",
    createdAt: new Date(2026, 11, 25, 19, 20),
  },
];
