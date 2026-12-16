-- Allow Stripe's "paused" status: a no-card trial that ends without a payment
-- method is paused rather than charged. Run once in the Supabase SQL Editor.
alter table subscriptions drop constraint subscriptions_status_check,
  add constraint subscriptions_status_check check (status in
  ('trialing','active','past_due','canceled','incomplete','incomplete_expired','unpaid','paused'));
alter table agencies drop constraint agencies_status_check,
  add constraint agencies_status_check check (status in
  ('incomplete','trialing','active','past_due','canceled','incomplete_expired','unpaid','paused'));
