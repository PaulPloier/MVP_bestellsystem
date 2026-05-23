# Mittagsmenue MVP

Next.js-14-MVP fuer ein Mittagsmenue-Bestellsystem mit Supabase, Tailwind CSS und App Router.

## Enthalten

- ` /order ` fuer die mobile Kundenseite mit Live-Menues aus `menu_items`
- ` /kitchen ` fuer das geschuetzte Kuechen-Dashboard mit Supabase Auth und Realtime
- Supabase-SQL fuer Tabellen, Policies, RPC und Realtime-Publication

## Setup

1. Abhaengigkeiten installieren:

   ```bash
   npm install
   ```

2. Umgebungsvariablen anlegen:

   ```bash
   cp .env.example .env.local
   ```

3. In Supabase die Datei [supabase/schema.sql](/Users/paulploier/Documents/New%20project/mittagsmenue-mvp/supabase/schema.sql) im SQL Editor ausfuehren.

4. In Supabase unter Auth einen Kuechen-Benutzer per E-Mail/Passwort anlegen.

5. Optional Menues fuer heute eintragen:

   ```sql
   insert into public.menu_items (name, description, available_today, category)
   values
     ('Wiener Schnitzel', 'Mit Petersilienkartoffeln', true, 'Klassiker'),
     ('Rindsgulasch', 'Mit Semmelknoedel', true, 'Klassiker'),
     ('Veggie Bowl', 'Mit Ofengemuese und Kraeuterreis', true, 'Vegetarisch');
   ```

6. Entwicklung starten:

   ```bash
   npm run dev
   ```

## Hinweise

- Die Kundenseite verwendet die RPC `create_public_order`, damit eine oeffentliche Bestellung eine Bestellnummer zurueckbekommt, ohne oeffentlichen Lesezugriff auf `orders` zu brauchen.
- Realtime fuer neue Bestellungen und Statuswechsel laeuft ueber die Supabase-Publication `supabase_realtime`.
