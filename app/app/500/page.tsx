import { notFound } from "next/navigation";

export default function ServerErrorPreview() {
  if (process.env.NODE_ENV !== "development") notFound();
  throw new Error("Preview of the 500 page");
}
