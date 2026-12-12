drop policy if exists "anyone send" on public.contact_messages;
create policy "anyone send" on public.contact_messages for insert to anon, authenticated
with check (
  char_length(btrim(name)) between 1 and 200
  and char_length(email) between 3 and 320 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  and char_length(btrim(message)) between 1 and 5000
  and (subject is null or char_length(subject) <= 300)
);

drop policy if exists "anyone upload quote files" on storage.objects;
create policy "client upload own quote files" on storage.objects for insert to authenticated
with check (bucket_id = 'quote-files' and (storage.foldername(name))[1] = (select auth.uid()::text));
create policy "guest upload quote files" on storage.objects for insert to anon
with check (bucket_id = 'quote-files' and (storage.foldername(name))[1] = 'guest' and owner_id is null);