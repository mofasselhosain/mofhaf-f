"use client"

import { Suspense } from "react";

interface CategoryPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function CategoryPage({
  params,
}: CategoryPageProps) {
  const { slug } = await params;
  // console.log(slug)

  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
    {/* <h1>Comming:{slug} </h1> */}
       <Suspense fallback={<p>Loading products...</p>}>
      <div>{slug}</div>
      </Suspense>
    </div>
  );
}
