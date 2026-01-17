-- Create a function to increment song plays
create or replace function increment_plays(song_id uuid)
returns void as $$
begin
  update songs
  set plays_count = plays_count + 1
  where id = song_id;
end;
$$ language plpgsql security definer;
