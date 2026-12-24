"use client";

import dynamic from "next/dynamic";

// Next.js sends the root "not found" page along with every page. Loaded like this, the other pages do
// not get all styles with it.
const NotFoundWindow = dynamic(() => import("@/components/NotFoundWindow/NotFoundWindow"));

export default function NotFoundLoader() {
  return <NotFoundWindow />;
}
