-- Allows United Arab Emirates listings (offers shown in AED).
-- Run once in the Supabase SQL Editor, BEFORE the matching code goes live.

alter table listings drop constraint if exists listings_country_check;
alter table listings
  add constraint listings_country_check check (country in ('AU', 'NZ', 'US', 'CA', 'AE'));

-- Check: existing listings are unchanged.
select country, count(*) from listings group by country;
