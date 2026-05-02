# Example: Complete Security Audit

This example shows a full security audit response format.

---

## 🔒 Security Assessment: User Management API

**Scope:** REST API endpoints for user management
**Date:** 2025-11-09
**Risk Level:** High (Critical issues identified)

---

## Executive Summary

Security review identified **3 critical**, **2 high**, and **4 medium** severity vulnerabilities.
Immediate action required to address critical issues before production deployment.

**Critical Issues:**
1. SQL Injection in user search
2. Broken authentication (no password hashing)
3. Sensitive data exposure in logs

---

## Findings

### Critical Issues

#### 1. SQL Injection Vulnerability

**Severity:** Critical
**CVSS Score:** 9.8
**CWE:** CWE-89 (SQL Injection)
**Location:** `/api/users/search` endpoint

**Description:**
User input directly concatenated into SQL query without sanitization.

**Proof of Concept:**
```bash
curl "http://api.example.com/api/users/search?name=' OR '1'='1"
```

**Vulnerable Code:**
```javascript
app.get('/api/users/search', (req, res) => {
  const query = `SELECT * FROM users WHERE name = '${req.query.name}'`;
  db.query(query);
});
```

**Impact:**
- Complete database compromise
- Data exfiltration
- Data modification/deletion

**Remediation:**
```javascript
// Parameterized query
const query = 'SELECT * FROM users WHERE name = ?';
db.query(query, [req.query.name]);

// Or ORM
User.findAll({ where: { name: req.query.name } });
```

**Priority:** Fix immediately

---

#### 2. Passwords Stored in Plaintext

**Severity:** Critical
**CVSS Score:** 9.1
**CWE:** CWE-256

**Remediation:**
```javascript
import bcrypt from 'bcrypt';

// Hash on registration
const passwordHash = await bcrypt.hash(password, 12);

// Verify on login
const valid = await bcrypt.compare(input, user.passwordHash);
```

---

#### 3. Sensitive Data Logged

**Severity:** Critical
**CWE:** CWE-532

**Vulnerable:**
```javascript
console.log('Login:', req.body); // Logs password!
```

**Fixed:**
```javascript
console.log('Login:', { email: req.body.email, ip: req.ip });
```

---

### High Severity

#### 4. Missing Rate Limiting

```javascript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5
});

app.post('/login', limiter, handler);
```

#### 5. No HTTPS Enforcement

```javascript
import helmet from 'helmet';
app.use(helmet());

// Redirect HTTP to HTTPS in production
```

---

## Recommendations

### Immediate (24 hours)
1. Fix SQL Injection
2. Hash passwords
3. Sanitize logs
4. Add rate limiting
5. Force HTTPS

### Short-term (1 week)
1. Input validation library
2. CSRF protection
3. Security headers
4. Dependency scanning

### Long-term (1 month)
1. Security training
2. Secure SDLC
3. Penetration testing
4. Bug bounty program

---

## Security Tools Setup

```bash
npm install helmet express-rate-limit bcrypt
npm install --save-dev snyk

npm audit --audit-level=high
npx snyk test
```

---

🎯 COMPLETED: [SKILL:security] Security audit complete, 9 vulnerabilities identified
🗣️ CUSTOM COMPLETED: [SKILL:security] Audit done, 3 critical issues
