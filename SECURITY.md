# Security Policy

## Supported Versions

| Version | Supported |
|---------|-----------|
| 1.x     | ✅ Yes    |

## Reporting a Vulnerability

**Please do NOT open a public GitHub issue for security vulnerabilities.**

If you discover a security vulnerability in DetectAI, please report it responsibly:

1. **Email**: Send a detailed description to the repository owner via GitHub's private vulnerability reporting feature (Security → Report a vulnerability).
2. **Include**:
   - A clear description of the vulnerability
   - Steps to reproduce
   - Potential impact
   - Any suggested mitigations (optional but appreciated)

### What to Expect

- **Acknowledgement**: Within 48 hours of your report.
- **Assessment**: Within 7 days we will assess the severity and impact.
- **Resolution**: We aim to release a fix within 30 days for critical issues.
- **Credit**: Reporters will be credited in the release notes unless they prefer anonymity.

## Scope

The following are **in scope** for security reports:

- Backend API (`backend/`) — injection attacks, CORS misconfigurations, rate-limit bypasses
- Chrome Extension (`extension/`) — content script injection, permission abuse
- Data handling — any unintended leakage of submitted text

The following are **out of scope**:

- Issues in third-party dependencies (please report those upstream)
- Theoretical attacks with no practical exploit path

## Security Design Notes

- DetectAI processes text **locally** using rule-based heuristics. No text is sent to external AI APIs.
- The backend runs exclusively on `localhost` in the default configuration. It is not designed to be exposed to the public internet without additional hardening.
- CORS is restricted to a configurable allowlist (see `.env.example`).
- Rate limiting and security headers (via `helmet`) are applied to all API endpoints.
