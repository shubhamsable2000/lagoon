
-- Create a new storage bucket for PDFs
insert into storage.buckets (id, name, public)
values ('pdfs', 'pdfs', true);

-- Create a policy to allow authenticated users to upload PDFs
create policy "Allow users to upload PDFs"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'pdfs'
  and storage.extension(name) = 'pdf'
);

-- Create a policy to allow anyone to view PDFs
create policy "Allow public to view PDFs"
on storage.objects for select
to public
using (bucket_id = 'pdfs');
