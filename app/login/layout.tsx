import type { Metadata } from "next";
import { messages } from "@/content/en";

const text = messages.login;

// The page itself runs in the browser and cannot have these.
export const metadata: Metadata = {
  title: text.title,
  description: text.pageDescription,
  alternates: { canonical: "/login" },
};

export default function LoginLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
