import { useEffect, useRef } from "react";
import { useRouter } from "@tanstack/react-router";
import { createRecipe } from "@/lib/db";
import { slugify } from "@/lib/slugify";

export const AddRecipe = () => {
  const router = useRouter();
  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    (async () => {
      const title = "Untitled recipe";

      const id = await createRecipe({
        title,
        ingredients: [],
        blocks: [],
        customOrder: 0,
      });

      router.navigate({
        to: "/recipe/$id/$slug",
        params: { id, slug: slugify(title) },
        replace: true,
      });
    })();
  }, [router]);

  return null;
};