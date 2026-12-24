import type { Metadata } from "next";
import NotFoundLoader from "@/components/NotFoundWindow/NotFoundLoader";
import { messages } from "@/content/en";

export const metadata: Metadata = {
  title: messages.notFound.pageTitle,
};

export default function NotFound() {
  return <NotFoundLoader />;
}
