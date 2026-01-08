---
description: Security review - OWASP-baserad kodgranskning
---

# Security Review

Utför en säkerhetsgranskning av angiven kod eller katalog.

## Granskningsprotokoll

### 1. Identifiera scope
- Vilka filer ska granskas?
- Vilket språk/ramverk?
- Vilken typ av applikation?

### 2. OWASP Top 10 Check

| Risk | Kontroll |
|------|----------|
| A01 Broken Access Control | Autentisering, auktorisering, RBAC |
| A02 Cryptographic Failures | Kryptering, hemliga nycklar, TLS |
| A03 Injection | SQL, XSS, Command injection |
| A04 Insecure Design | Arkitekturbrister, trust boundaries |
| A05 Security Misconfiguration | Default-lösenord, exponerade endpoints |
| A06 Vulnerable Components | Beroenden med kända sårbarheter |
| A07 Authentication Failures | Session, lösenord, MFA |
| A08 Software Integrity | Supply chain, CI/CD säkerhet |
| A09 Logging Failures | Audit trails, alerting |
| A10 SSRF | Server-side request forgery |

### 3. Kodspecifika kontroller

**JavaScript/TypeScript:**
- `eval()`, `innerHTML`, `dangerouslySetInnerHTML`
- Osanerad user input
- Exponerade API-nycklar

**Python:**
- `pickle`, `exec()`, `eval()`
- SQL string concatenation
- Osäker deserialisering

**Bash:**
- Unquoted variables
- Command injection via user input

### 4. Output-format

```
## Security Review: [Fil/Katalog]
**Datum:** YYYY-MM-DD
**Severity:** [Critical/High/Medium/Low/Info]

### Sammanfattning
[Kort överblick]

### Findings

#### [SEVERITY] Finding 1
- **Fil:** path/to/file.ts:123
- **Risk:** [Beskriv risken]
- **Rekommendation:** [Åtgärd]
- **Kod:**
```language
[Sårbar kod]
```

### Rekommendationer
1. [Prioriterad åtgärd]
2. ...

### Positiva observationer
- [Vad som redan är bra]
```

## Input

Target: $ARGUMENTS

## Instruktion

Om inget target anges, granska nuvarande arbetskatalog.
Använd Glob och Grep för att hitta potentiellt sårbara mönster.
