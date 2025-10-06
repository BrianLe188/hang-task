import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";
import { join } from "path";

export default getRequestConfig(async () => {
  const store = await cookies();
  const locale = store.get("locale")?.value || "vi";

  const jsonPath = join("..", "..", "locales", `${locale}.json`);

  return {
    locale,
    messages: (await import(jsonPath)).default,
  };
});
