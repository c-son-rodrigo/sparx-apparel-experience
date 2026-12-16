import { queryOptions, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const siteContentQuery = queryOptions({
  queryKey: ["site-content"],
  staleTime: 60_000,
  queryFn: async () => {
    const { data, error } = await supabase.from("site_content").select("key, value");
    if (error) throw error;
    return Object.fromEntries(data.map((item) => [item.key, item.value])) as Record<string, string>;
  },
});

export function useSiteContent() {
  return useQuery(siteContentQuery);
}
