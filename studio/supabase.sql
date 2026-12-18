-- Extension facultative. Valider sur une copie du CRM avant déploiement.
-- La table maquette_requests et sa politique d'insertion restent inchangées.
begin;
create table if not exists public.webora_suivi (
 request_id uuid primary key references public.maquette_requests(id) on delete cascade,
 etape text not null check (etape in ('Nouveau','À contacter','Contacté','Maquette en préparation','Maquette envoyée','Devis envoyé','En négociation','Client confirmé','Perdu')),
 montant numeric(12,2) check (montant>=0),
 note text check (length(note)<=1500),
 modification timestamptz default now() not null
);
alter table public.webora_suivi enable row level security;
revoke all on public.webora_suivi from public,anon,authenticated;
grant select, insert, update on public.webora_suivi to authenticated;
drop policy if exists webora_suivi_admin on public.webora_suivi;
create policy webora_suivi_admin on public.webora_suivi for all to authenticated
 using ((select public.current_crm_role())='admin')
 with check ((select public.current_crm_role())='admin');
commit;
-- Contrôles de configuration sans lecture des demandes.
select tablename,policyname,roles,cmd from pg_policies
where schemaname='public' and tablename in ('maquette_requests','webora_suivi');
