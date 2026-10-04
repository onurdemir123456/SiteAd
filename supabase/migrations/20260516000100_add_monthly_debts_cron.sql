create extension if not exists pg_cron with schema extensions;

create unique index if not exists debts_apartment_period_month_idx
on public.debts (apartment, period_month);

create or replace function public.copy_previous_month_debts(target_date date default current_date)
returns void
language sql
as $$
  insert into public.debts (
    apartment,
    amount,
    last_payment_date,
    is_paid,
    period_month
  )
  select
    previous_debts.apartment,
    previous_debts.amount,
    (date_trunc('month', target_date) + interval '1 month - 1 day')::date,
    false,
    date_trunc('month', target_date)::date
  from public.debts previous_debts
  where previous_debts.period_month = date_trunc('month', target_date - interval '1 month')::date
    and not exists (
      select 1
      from public.debts current_debts
      where current_debts.apartment = previous_debts.apartment
        and current_debts.period_month = date_trunc('month', target_date)::date
    );
$$;

select cron.unschedule(jobname)
from cron.job
where jobname = 'copy-previous-month-debts';

select cron.schedule(
  'copy-previous-month-debts',
  '0 0 1 * *',
  $$select public.copy_previous_month_debts(current_date);$$
);
