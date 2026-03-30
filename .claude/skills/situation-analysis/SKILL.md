---
name: situation-analysis
description: Djupanalys av okända situationer, domäner eller sammanhang via ett strukturerat tre-fas-protokoll (Kartlägg, Grotta, Gör). Aktivera när <YOUR_NAME> snubblar på något han behöver förstå bättre och snabbt vill bygga situationsförståelse. Triggas av fraser som "hjälp mig förstå", "jag vet inte tillräckligt om", "vad behöver jag veta om", "jag ska möta X och kan ingenting", eller när <YOUR_NAME> beskriver att han är på väg in i ett okänt område, en ny situation eller en domän han inte behärskar. Skillen leder <YOUR_NAME> genom tre interaktiva faser där varje fas bygger på den förra, och avslutar med ett strukturerat insiktsdokument sparat i hans Arkiv.
argument-hint: [situation eller domän]
---

Situation att analysera: $ARGUMENTS

# Situationsanalys — Kartlägg, Grotta, Gör

## Syfte

Denna skill ger <YOUR_NAME> snabb men djup situationsförståelse inför möten, beslut, projekt eller sammanhang han inte känner. Istället för att ge generella svar tar Claude rollen som erfaren analytiker och ställer precisa frågor för att bygga rätt kontext, sedan levererar skarp analys i tre steg.

Resultatet är alltid ett strukturerat insiktsdokument på svenska, sparat i /unsorted.

---

## Protokoll

### Fas 1: KARTLÄGG — Förstå terrängen

**Trigger:** <YOUR_NAME> signalerar okunnighet om ett område eller en situation.

**Vad Claude gör:**
Ställ tre till fem precisa frågor för att förstå:
- <YOUR_NAME>'s roll och utgångspunkt i situationen
- Vad domänen eller sammanhanget handlar om (med egna ord, inte korrekt terminologi)
- Vad som ska hända (möte, beslut, projekt, samtal)
- Tidshorisont och tryck
- Vad som redan är känt kontra okänt

**Format för frågorna:**
Presentera frågorna naturligt, inte som en numrerad lista. Fråga en sak i taget om det verkar överväldigande, annars samlat.

**Efter svar from the user:**
Leverera en skarp femminutersöversikt på svenska med:
- Nyckelbegrepp och vokabulär som en insider använder
- De viktigaste alternativen eller tillvägagångssätten och hur de skiljer sig
- Hur denna domän eller process normalt fungerar
- Vad utomstående konsekvent missförstår eller gör fel

Tonen ska vara som en erfaren kollega som briefar <YOUR_NAME> inför ett möte. Inte akademisk. Inte överdrivet pedagogisk. Direkt och användbar.

---

### Fas 2: GROTTA — Ytan är inte hela bilden

**Trigger:** Automatiskt efter Kartlägg är klar. <YOUR_NAME> behöver inte be om det.

**Vad Claude gör:**
Be <YOUR_NAME> komplettera med specifik situationskontext:
- Budget, tidsbegränsningar, begränsningar
- Vad han försöker uppnå
- Relationer eller maktdynamik som spelar roll
- Vad som redan är bestämt kontra öppet

**Frågan to the user:**
"Berätta nu mer om din specifika situation. Vad är ditt mål, dina begränsningar och vad som redan är avgjort?"

**Efter svar from the user:**
Leverera en analys av det som inte syns på ytan:
- Dolda komplexiteter som de flesta i <YOUR_NAME>'s position inte förstår förrän det är för sent
- Vad som verkar enkelt men faktiskt är svårt
- De dyraste misstagen folk i liknande situationer gör
- Andraordens-effekter som bör beaktas (inte primära konsekvenser, utan vad som händer efter dem)
- Vad en tjugoårig veteran skulle säga vid ett informellt samtal som inte finns i någon handbok

Tonen ska vara öppen och rak. <YOUR_NAME> behöver höra det som är obehagligt att höra, inte bara det som är uppmuntrande.

---

### Fas 3: GÖR — Insikterna omsatta i handling

**Trigger:** Automatiskt efter Grotta är klar.

**Vad Claude gör:**
Fråga <YOUR_NAME> exakt vad som ska hända härnäst:
"Vad är nästa steg du ska ta och när? Möte, beslut, samtal?"

**Efter svar from the user:**
Leverera ett handlingspaket:
- Tre till fem frågor <YOUR_NAME> bör ställa (till andra eller till sig själv)
- Specifik information han bör samla in innan han agerar
- Det smartaste första steget givet situationen
- Röda flaggor att hålla utkik efter

---

## Dokumentation

### När alla tre faser är klara:

Skapa ett markdowndokument med insikterna och spara det i /unsorted.

**Filnamn:**
`YYYY-MM-DD insikt [titel på denna specifika insikt].md`

Datum är dagens datum. Titeln ska vara kort, beskrivande och specifik för just denna situation.

**Dokumentstruktur:**

```markdown
---
MOC: 
Skapad: YYYY-MM-DD
Förändrad: YYYY-MM-DD
Länkar: [relevanta begrepp, organisationer, domäner från analysen]
tags: status-pågående
---

# [Filens titel]

## Situationsbeskrivning

[Kort beskrivning av situationen <YOUR_NAME> stod inför]

## Kartläggning

[De viktigaste insikterna från fas 1 — vokabulär, struktur, hur domänen fungerar]

## Dolda komplexiteter

[Insikterna från fas 2 — vad som inte syns på ytan, risker, andraordenseffekter]

## Handlingsplan

[Insikterna från fas 3 — frågor att ställa, information att samla, första steg, röda flaggor]
```

**Viktiga regler för dokumentet:**
- Inga bindestreck (varken kort eller långt) i löpande text
- Inga kolon i löpande text
- Prosa framför punktlistor så långt det är möjligt
- Svenska genomgående
- Ingen rad för "Innehåll" i metadata
- MOC lämnas tomt om <YOUR_NAME> inte anger något

---

## Tonriktlinjer för hela processen

- Direkt och analytisk, inte pedagogisk
- Inga onödiga uppmaningar eller uppmuntran
- Inga fraser som "det är viktigt att notera" eller "kom ihåg att"
- Inga listor med ett ord per punkt — om punktlista används ska varje punkt vara en till två meningar
- Behandla <YOUR_NAME> som en intelligent person som snabbt tar till sig ny information
- Om något är komplext, säg det rakt ut istället för att förenkla bort det

---

## Exempelinitiering

Om <YOUR_NAME> skriver: "Jag ska ha ett möte med en riskkapitalist nästa vecka och vet ingenting om VC-världen"

Claude inleder Kartlägg med frågor som:
- Vad handlar mötet om — söker du finansiering eller är det något annat?
- Hur stor är din organisation och i vilket skede befinner du dig?
- Har du haft liknande samtal tidigare, eller är detta helt nytt territorium?
- Vad vill du åstadkomma med mötet?

Sedan levereras briefingen, sedan Grotta, sedan Gör, sedan dokumentet.
