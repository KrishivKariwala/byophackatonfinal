-- Where a place's coordinates came from. "pin" = the owner picked the exact spot on a map, "gps" = measured on the spot.
-- Empty = only the area's centre (what every place had before), so maps links fall back to the typed address instead of a guessed point.
alter table outlets add column if not exists geo_source text check (geo_source in ('pin', 'gps'));
alter table ngos add column if not exists geo_source text check (geo_source in ('pin', 'gps'));
