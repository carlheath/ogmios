# Referens: Transkriptformat

Denna skill hanterar olika transkriptformat. Här dokumenteras vanliga format och hur de parsas.

## Format 1: Q/A eller I/R

### Exempel
```
Q: Kan du berätta om hur förändringen påverkade ditt arbete?
A: Ja, det var ju rätt omvälvande faktiskt. Vi hade ju jobbat på ett
   sätt i många år och plötsligt skulle allt vara annorlunda...

Q: Vad menar du med "annorlunda"?
A: Jo, alltså tidigare hade vi tydliga rutiner...
```

### Parsning
- Segmentgräns: Varje Q/A-par = ett segment
- Fråga: Text efter `Q:` eller `I:`
- Svar: Text efter `A:` eller `R:`

---

## Format 2: Namngivna talare

### Exempel
```
Intervjuare: Kan du berätta om hur förändringen påverkade ditt arbete?

Maria: Ja, det var ju rätt omvälvande faktiskt. Vi hade ju jobbat på
ett sätt i många år och plötsligt skulle allt vara annorlunda...

Intervjuare: Vad menar du med "annorlunda"?

Maria: Jo, alltså tidigare hade vi tydliga rutiner...
```

### Parsning
- Segmentgräns: Intervjuare-Informant-par
- Identifiera intervjuare via roll ("Intervjuare", "Forskare", etc.)
- Informantnamn noteras som pseudonym

---

## Format 3: Tidsstämplar

### Exempel
```
[00:00:15] Intervjuare: Kan du berätta om hur förändringen påverkade
ditt arbete?

[00:00:32] Informant: Ja, det var ju rätt omvälvande faktiskt. Vi hade
ju jobbat på ett sätt i många år och plötsligt skulle allt vara
annorlunda...

[00:01:45] Intervjuare: Vad menar du med "annorlunda"?

[00:01:52] Informant: Jo, alltså tidigare hade vi tydliga rutiner...
```

### Parsning
- Tidsstämplar bevaras som källreferens
- Segmentgräns: Intervjuare-Informant-par
- Format: `[HH:MM:SS]` eller `[MM:SS]`

---

## Format 4: Numrerade frågor

### Exempel
```
FRÅGA 1: Kan du berätta om hur förändringen påverkade ditt arbete?

SVAR: Ja, det var ju rätt omvälvande faktiskt. Vi hade ju jobbat på
ett sätt i många år och plötsligt skulle allt vara annorlunda...

FRÅGA 2: Vad menar du med "annorlunda"?

SVAR: Jo, alltså tidigare hade vi tydliga rutiner...
```

### Parsning
- Segmentgräns: Varje numrerad fråga + svar
- Frågenummer bevaras i segmentrubrik

---

## Format 5: Ostrukturerad/Fri dialog

### Exempel
```
Vi pratade om hur det var innan förändringen genomfördes. Maria
berättade att de hade jobbat på samma sätt i många år. "Det var
tryggt på något sätt, man visste vad som gällde." När jag frågade
om övergången beskrev hon den som "kaotisk" och menade att ingen
riktigt visste vad som förväntades. "Vi fick liksom uppfinna hjulet
på nytt varje dag."
```

### Parsning
- Segmentera efter tematiska skiften
- Identifiera inbäddade citat (inom citattecken)
- Skapa segment: "Tematiskt block: [beskrivning]"
- Notera: Denna format kräver mer tolkning

---

## Format 6: Automatisk transkribering (t.ex. Whisper, Otter)

### Exempel
```
Speaker 1 [00:00:15]: Kan du berätta om hur förändringen påverkade
ditt arbete?

Speaker 2 [00:00:32]: Ja, det var ju rätt omvälvande faktiskt. Vi hade
ju jobbat på ett sätt i många år och plötsligt skulle allt vara
annorlunda...
```

### Parsning
- Identifiera Speaker 1 som intervjuare (oftast första talare)
- Speaker 2+ som informant(er)
- Tidsstämplar bevaras
- OBS: Kan innehålla transkriptionsfel - verifiera citat mot ljudfil

---

## Format 7: Fokusgruppsformat

### Exempel
```
Moderator: Vad tänker ni om förändringen?

Deltagare A: Jag tycker det har varit positivt...

Deltagare B: Ja, jag håller med, men samtidigt...

Deltagare C: För min del var det mer komplicerat...
```

### Parsning
- Varje deltagare får eget ID i citatreferens
- Segmentera per fråga (inkludera alla svar)
- Notera talarinteraktion

---

## Allmänna riktlinjer

### Segmentering vid oklart format

1. **Leta efter intervjuarens frågor** - ofta börjar med frågeord
2. **Identifiera tematiska skiften** - nytt ämne = nytt segment
3. **Bevara kontext** - hellre för långa segment än för korta

### Citatextraktion

Oavsett format, vid citatextraktion:

1. **Bevara exakt formulering** - även grammatiska fel, talspråk
2. **Markera utelämningar** med `[...]`
3. **Lägg till förtydliganden** med `[förklaring]`
4. **Notera källposition** (rad, tidsstämpel, frågenummer)

### Exempel på citatformatering

**Original i transkript:**
```
[00:15:32] Maria: Ja, det var ju... alltså vi visste inte riktigt
vad som hände. Chefen sa en sak och sen var det nåt annat som gällde.
```

**Formaterat citat:**
```
> "Vi visste inte riktigt vad som hände. Chefen sa en sak och sen
> var det nåt annat som gällde."
>
> — **[C07]** | Segment 4 | Tema: Kommunikationsbrister | [00:15:32]
```

**Med förtydligande:**
```
> "Vi visste inte riktigt vad som hände. [Avdelnings]chefen sa en
> sak och sen var det nåt annat som gällde."
```

**Med utelämning:**
```
> "Vi visste inte riktigt vad som hände [...] det var nåt annat
> som gällde."
```

---

## Problemlösning

### Problem: Kan inte identifiera talare
**Lösning:** Anta att första unika talare är intervjuare. Dokumentera antagandet.

### Problem: Överlappande tal/avbrott
**Lösning:** Markera med `[avbrott]` eller `[samtidigt tal]`. Inkludera båda perspektiv.

### Problem: Ohörbart/oläsligt
**Lösning:** Markera med `[ohörbart]`. Undvik citat från dessa passager.

### Problem: Blandade format inom samma transkript
**Lösning:** Identifiera dominant format. Notera avvikelser i metadata.
