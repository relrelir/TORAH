-- Allow authenticated users to edit and create rows
create policy "Allow authenticated users to manage website content"
on website_content for all
to authenticated
with check (true);