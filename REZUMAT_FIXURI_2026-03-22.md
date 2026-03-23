# Rezumat fixuri - 22.03.2026

Acest document centralizeaza modificarile implementate in sesiunea de lucru din aceasta seara.

## 1. Perchezitie politie si confiscare iteme

- S-a consolidat detectia rolului de politist in fluxul de perchezitie.
- S-a stabilizat permisiunea de confiscare (`allowTake`) in sesiunea de cautare player.
- S-a pastrat transferul corect pentru itemele din fast slots prin maparea pe sloturi reale.

## 2. Flux complet pentru amenzi si arestari

- S-a montat componenta lipsa pentru arest (`JailClipboard`) in layout-ul CEF.
- Validarile pentru amenzi au fost intarite:
  - verificare robusta de apartenenta la politie;
  - blocare self-fine.
- Validarile pentru arest/jail au fost intarite:
  - verificare robusta de apartenenta la politie;
  - blocare self-arrest;
  - obligativitate catuse inainte de arest;
  - protectie pentru jucatori deja incarcerati.

## 3. Radio: normalizare frecvente si restrictii pe factiuni

- S-a eliminat afisarea cu `.00` pentru frecvente (client, server, CEF).
- S-au introdus restrictii server-side:
  - frecventa `2` doar pentru Politia Romana;
  - frecventa `3` doar pentru Spital.
- S-a adaugat pre-validare client-side pentru UX mai bun la schimbarea frecventei.
- S-a introdus proc de validare server-side pentru accesul la frecvente.

## 4. Tuning: suport complet pentru pearlescent

- S-a adaugat `pearlescentColor` in modelul de tuning.
- S-a adaugat optiune in UI pentru selectia culorii perlate.
- S-au implementat preview/apply/sync pentru pearlescent pe client.
- S-a implementat persistenta pearlescent in merge-ul server-side.
- S-a corectat aplicarea pearlescent la load impreuna cu paint/chameleon/wheel color.
- S-a adaugat suport de revert corect pentru aceasta modificare.

## 5. Eliminare sisteme de sunet nedorite

- S-au eliminat polyzone-urile cu sunete ambientale:
  - Forest ambience;
  - Gang ambience.
- S-a eliminat sistemul de sunet la alergare (running FX).

## 6. Stabilizare ragdoll/eject din vehicule

- S-a intarit logica seatbelt/siguranta pentru a preveni ejectari random din desync/physics spikes.
- S-a protejat `Client:ForceRagdoll` cu verificari native pentru starea in/spre vehicul.
- S-au protejat knockdown-urile server-side din weapon damage (headshot/legshot) cand tinta este in vehicul.
- S-a protejat logica low-health (needs) ca sa nu aplice ragdoll in stari legate de vehicul.

## 7. Fix pentru ragdoll in aer (fara gravitatie)

- S-a adaugat watchdog in render pentru cazuri rare de ragdoll in aer:
  - dezghetare (`freezePosition(false)`);
  - detach defensiv;
  - fortare `SET_ENTITY_HAS_GRAVITY = true`.

## 8. MDT Backup: waypoint automat

- Pentru codurile de backup, waypoint-ul se seteaza automat la primirea alertei.
- Nu mai este necesar butonul `VEZI LOCATIE` pentru setarea GPS.

## 9. Phone - Fotogram: editare username

- S-a adaugat input pentru username in profil (edit mode).
- S-a extins payload-ul de `updateProfile` cu campul `username`.
- Server-side:
  - normalizare username;
  - eliminare prefix `@` daca este introdus;
  - validare format/lungime;
  - verificare unicitate.
- S-a adaugat feedback de eroare in UI (ex: username deja ocupat).

## 10. Observatie de deploy

- A fost confirmat ca fisierul compilat poate ramane cu logica veche daca nu este rebuild/restart corect dupa modificari in `src`.

## Fisiere cheie atinse in sesiune

- `src/server/inventory/events.ts`
- `src/server/police/fines.ts`
- `src/server/mdt/jailpolitie.ts`
- `src/server/inventory/radio.ts`
- `src/client/inventory/radio.ts`
- `cef/src/components/new/WalkieTalkie.vue`
- `cef/src/components/Layout.vue`
- `src/client/vehicles/tuning.ts`
- `src/server/vehicles/tuning.ts`
- `cef/src/components/TuningRedesign.vue`
- `src/client/miscs/removals.ts`
- `src/client/vehicles/seatbelt.ts`
- `src/client/weapons/recoil.ts`
- `src/server/weapons/damage.ts`
- `src/client/players/needs.ts`
- `src/client/players/data.ts`
- `src/client/mdt/backup.ts`
- `src/client/phone/fotogram.ts`
- `src/server/phone/fotogram.ts`
- `cef/src/components/Phone/apps/Fotogram.vue`
