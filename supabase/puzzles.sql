-- Nunada Academy — migration: solved puzzles and fastest times, kept with the account
--
-- Run this in the Supabase SQL editor (Dashboard > SQL Editor > New query), and run it again after it changes (the last change added
-- Nurikabe). Safe to re-run: nothing that is saved is touched. Until it has been run, the puzzle games keep progress in the browser only, signed in or not.
--
-- What it adds:
--   puzzle_progress       one row per account, game and puzzle that was solved, with the fastest time; closed to every client role
--   sync_puzzles(game, items)   takes what a browser has ([{"puzzle": "t4-01", "time": 123}, ...]), keeps the faster time of each,
--                               and returns everything the account has for that game
--
-- Only a signed-in account can call the function, and it reads and writes the rows of that account only (auth.uid()). Times are in
-- tenths of a second; "time": null is a puzzle solved without a counted time.
--
-- The times come from the player's own browser, so a determined player can send any time they like. They are shown to that player
-- only: there is no board that compares accounts.

create table if not exists public.puzzle_progress (
  user_id    uuid not null references auth.users (id) on delete cascade,
  game       text not null,
  puzzle     text not null check (puzzle ~ '^[a-z0-9][a-z0-9-]{0,39}$'),
  best_time  integer check (best_time between 1 and 864000),
  solved_at  timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, game, puzzle)
);

-- The games that can be saved. Set apart from the table, so that running the file again also brings a table made by an earlier
-- version up to date.
alter table public.puzzle_progress drop constraint if exists puzzle_progress_game_check;
alter table public.puzzle_progress
  add constraint puzzle_progress_game_check check (game in ('nurikabe', 'hashi', 'tic-tac-logic', 'sudoku', 'sum-sudoku'));

-- Row-level security with no policy lets nobody in; the revoke closes the table grants that Supabase gives new
-- tables by default (to anon and authenticated, by name, not through PUBLIC).
alter table public.puzzle_progress enable row level security;
revoke all on table public.puzzle_progress from public, anon, authenticated;

create or replace function public.sync_puzzles(p_game text, p_items jsonb default '[]'::jsonb)
returns table (puzzle text, best_time integer)
language plpgsql
security definer
set search_path = public
as $$
#variable_conflict use_column
declare
  me uuid := auth.uid();
  items jsonb := coalesce(p_items, '[]'::jsonb);
begin
  if me is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  if p_game is null or p_game not in ('nurikabe', 'hashi', 'tic-tac-logic', 'sudoku', 'sum-sudoku') then
    raise exception 'unknown game' using errcode = '22023';
  end if;
  if jsonb_typeof(items) <> 'array' or jsonb_array_length(items) > 500 then
    raise exception 'a list of at most 500 puzzles is expected' using errcode = '22023';
  end if;

  -- Anything in the list that is not a puzzle with an id of the right shape is left out; a time that is no time counts as none.
  -- The same puzzle twice keeps its faster time. One account holds at most 500 puzzles of a game, so made-up ids cannot fill
  -- the database.
  with given as (
    select e ->> 'puzzle' as id,
           case
             when jsonb_typeof(e -> 'time') = 'number' and (e ->> 'time') ~ '^[0-9]{1,6}$' and (e ->> 'time')::integer between 1 and 864000
             then (e ->> 'time')::integer
           end as t
      from jsonb_array_elements(items) as e
     where jsonb_typeof(e) = 'object' and (e ->> 'puzzle') ~ '^[a-z0-9][a-z0-9-]{0,39}$'
  ),
  one as (
    select id, min(t) as t from given group by id
  ),
  known as (
    update public.puzzle_progress pp
       set best_time = least(pp.best_time, one.t), updated_at = now()
      from one
     where pp.user_id = me and pp.game = p_game and pp.puzzle = one.id
       and least(pp.best_time, one.t) is distinct from pp.best_time
    returning pp.puzzle
  ),
  fresh as (
    select one.id, one.t
      from one
     where not exists (select 1 from public.puzzle_progress pp where pp.user_id = me and pp.game = p_game and pp.puzzle = one.id)
     order by one.id
     limit greatest(0, 500 - (select count(*) from public.puzzle_progress pp where pp.user_id = me and pp.game = p_game))
  )
  insert into public.puzzle_progress as pp (user_id, game, puzzle, best_time)
  select me, p_game, fresh.id, fresh.t from fresh
  on conflict (user_id, game, puzzle) do update set best_time = least(pp.best_time, excluded.best_time), updated_at = now();

  return query
    select pp.puzzle, pp.best_time
      from public.puzzle_progress pp
     where pp.user_id = me and pp.game = p_game
     order by pp.puzzle;
end;
$$;

-- Supabase gives new functions to anon by default, so name the roles: close, then open to signed-in accounts only.
revoke execute on function public.sync_puzzles(text, jsonb) from public, anon, authenticated;
grant  execute on function public.sync_puzzles(text, jsonb) to authenticated;
