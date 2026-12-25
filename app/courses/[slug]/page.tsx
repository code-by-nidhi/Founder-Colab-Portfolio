import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TitlePage from "@/components/title/TitlePage";
import { COURSES, getCourse } from "@/lib/courses";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return COURSES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = getCourse((await params).slug);
  return { title: course ? `${course.name} — Gourav Gupta` : "Not found" };
}

export default async function CoursePage({ params }: Props) {
  const course = getCourse((await params).slug);
  if (!course) notFound();
  return <TitlePage brand={course} brands={COURSES} basePath="/courses" homeHash="#courses" />;
}
