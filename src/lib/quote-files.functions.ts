import { createServerFn } from "@tanstack/react-start";

const MAX_QUOTE_FILE_SIZE = 20 * 1024 * 1024;

export const uploadGuestQuoteFile = createServerFn({ method: "POST" })
  .inputValidator((input) => {
    if (!(input instanceof FormData)) throw new Error("Invalid upload request");
    const file = input.get("file");
    if (!(file instanceof File)) throw new Error("Choose a file to upload");
    if (file.size === 0 || file.size > MAX_QUOTE_FILE_SIZE) throw new Error("Files must be between 1 byte and 20 MB");
    if (!file.name.trim() || file.name.length > 255) throw new Error("The file name is invalid");
    if (file.type.length > 255) throw new Error("The file type is invalid");
    return { file };
  })
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const safeName = data.file.name.replace(/[^\w.-]/g, "_").slice(-160);
    const path = `guest/${crypto.randomUUID()}-${safeName}`;
    const { error } = await supabaseAdmin.storage.from("quote-files").upload(path, data.file, {
      contentType: data.file.type || "application/octet-stream",
      upsert: false,
    });
    if (error) throw new Error("The file could not be uploaded");
    return { path };
  });
