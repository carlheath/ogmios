# OWASP Top 10 (2021) - Quick Reference

## A01:2021 - Broken Access Control

**Issue:** Users can access resources they shouldn't
**Fix:** Implement proper authorization checks

```javascript
// ❌ VULNERABLE
app.get('/user/:id', (req, res) => {
  const user = db.getUser(req.params.id);
  res.json(user); // Any user can access any profile!
});

// ✅ SECURE
app.get('/user/:id', authenticateUser, (req, res) => {
  const requestedId = req.params.id;
  const currentUser = req.user;

  if (currentUser.id !== requestedId && !currentUser.isAdmin) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const user = db.getUser(requestedId);
  res.json(user);
});
```

## A02:2021 - Cryptographic Failures

**Issue:** Sensitive data exposed due to weak or missing encryption
**Fix:** Use strong cryptography

```javascript
// ❌ VULNERABLE
const user = {
  email: 'user@example.com',
  password: 'myPassword123' // Plaintext!
};

// ✅ SECURE
import bcrypt from 'bcrypt';

const saltRounds = 12;
const hashedPassword = await bcrypt.hash('myPassword123', saltRounds);

const user = {
  email: 'user@example.com',
  passwordHash: hashedPassword
};

// Verification
const isValid = await bcrypt.compare(inputPassword, user.passwordHash);
```

## A03:2021 - Injection

**Issue:** Untrusted data sent to interpreter (SQL, NoSQL, OS commands)
**Fix:** Parameterized queries, ORMs

```javascript
// ❌ VULNERABLE - SQL Injection
app.get('/search', (req, res) => {
  const query = `SELECT * FROM products WHERE name = '${req.query.name}'`;
  db.query(query); // Attacker: ' OR '1'='1
});

// ✅ SECURE - Parameterized query
app.get('/search', (req, res) => {
  const query = 'SELECT * FROM products WHERE name = ?';
  db.query(query, [req.query.name]);
});

// ✅ SECURE - ORM
const products = await Product.findAll({
  where: { name: req.query.name }
});
```

## A04:2021 - Insecure Design

**Issue:** Missing or ineffective security controls
**Fix:** Threat modeling, secure design patterns

- Use established security patterns
- Implement defense in depth
- Limit resource consumption
- Segregate tenants

## A05:2021 - Security Misconfiguration

**Issue:** Insecure default configs, verbose errors, unnecessary features
**Fix:** Hardened configs, security headers

```javascript
import helmet from 'helmet';

app.use(helmet()); // Sets secure headers
app.disable('x-powered-by');

// Production error handling
app.use((err, req, res, next) => {
  console.error(err); // Log full error
  res.status(500).json({ error: 'Internal server error' }); // Don't expose details
});
```

## A06:2021 - Vulnerable Components

**Issue:** Using components with known vulnerabilities
**Fix:** Regular updates, vulnerability scanning

```bash
npm audit --audit-level=high
npx snyk test
```

## A07:2021 - Authentication Failures

**Issue:** Weak authentication mechanisms
**Fix:** Strong authentication with MFA, rate limiting

```javascript
import rateLimit from 'express-rate-limit';

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Too many login attempts'
});

app.post('/login', loginLimiter, async (req, res) => {
  // Verify password with bcrypt
  // Check 2FA if enabled
  // Generate secure session token
});
```

## A08:2021 - Software and Data Integrity Failures

**Issue:** Code and data integrity not verified
**Fix:** Digital signatures, integrity checks, secure CI/CD

```javascript
// Verify webhook signatures
const signature = req.headers['x-signature'];
const expectedSignature = crypto
  .createHmac('sha256', webhookSecret)
  .update(JSON.stringify(req.body))
  .digest('hex');

if (signature !== expectedSignature) {
  return res.status(401).json({ error: 'Invalid signature' });
}
```

## A09:2021 - Security Logging and Monitoring Failures

**Issue:** Insufficient logging, detection, and response
**Fix:** Comprehensive security logging

```javascript
// Log security events (NOT sensitive data)
logger.info('Login attempt', {
  email: req.body.email,
  ip: req.ip,
  userAgent: req.headers['user-agent'],
  success: false,
  reason: 'invalid_password'
});

// Never log: passwords, tokens, PII, credit cards
```

## A10:2021 - Server-Side Request Forgery (SSRF)

**Issue:** App fetches remote resources without validation
**Fix:** Validate and sanitize URLs, use allowlists

```javascript
// ❌ VULNERABLE
app.get('/fetch', async (req, res) => {
  const response = await fetch(req.query.url); // Can access internal services!
  res.send(await response.text());
});

// ✅ SECURE
const ALLOWED_DOMAINS = ['api.example.com', 'cdn.example.com'];

app.get('/fetch', async (req, res) => {
  const url = new URL(req.query.url);

  if (!ALLOWED_DOMAINS.includes(url.hostname)) {
    return res.status(400).json({ error: 'Domain not allowed' });
  }

  const response = await fetch(url.toString());
  res.send(await response.text());
});
```
