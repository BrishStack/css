# Security

This repository follows the BrishStack [security policy](https://github.com/BrishStack/.github/blob/main/SECURITY.md). In short:

- **Report privately.** Use GitHub's **Security → Report a vulnerability** on this repository, or email **security@brishstack.com**. Do not open a public issue, discussion or pull request.
- We acknowledge a report within **3 working days**, and confirm or rule out the problem, and agree a disclosure date with you, within **10 working days**.
- Fixes are released with a GitHub security advisory. You are credited unless you ask us not to be.
- Security fixes go to the latest `0.x` minor release. After 1.0, to the latest minor of the current and previous major versions. See [VERSIONING.md](VERSIONING.md).

## What this package promises

`@brishstack/css` is built to be safe when it styles markup you do not control: a CMS page, user-generated content, AI-generated HTML. The full model, with its limits, is in [docs/safety.md](docs/safety.md). In short, **class names are treated as untrusted input**, and:

- a class name cannot break out of its CSS rule;
- a hostile arbitrary value or variant produces no CSS, and a warning;
- the browser runtime loads no URL from a class unless you list it in `allowedUrls`, and bounds how many classes it keeps;
- the parser's running time grows linearly with its input, including hostile input.

## What is in scope

Reports we especially want, for the code published from this repository (`@brishstack/css` and the `bscss` command):

- **A class name or value that escapes its rule or declaration**, in the engine, the `bscss` command, the Vite plugin or the runtime. The fuzz test in [`test/fuzz.test.ts`](test/fuzz.test.ts) covers 20,000 seeded cases; a case it misses is a vulnerability.
- **A way to make the browser runtime load a URL that `allowedUrls` does not allow**, through any CSS function that takes a URL.
- **An input that makes the parser or the runtime run for super-linear time, or grow memory without bound.**
- **Prototype pollution or unexpected writes** through `bx()`, `variants()` or the configuration reader.
- **Release integrity**: anything that would let someone publish, or alter, a package that did not come from this repository's release workflow.

## What is out of scope

- **Untrusted CSS.** The stylesheet you pass to `compile()`, `@theme`, `@base`, `@components`, `@utilities` and `@variants` is code, and is trusted. Do not build it from user input.
- **HTML and script injection (XSS).** This package styles markup; it does not sanitise it. Sanitise HTML separately.
- Vulnerabilities in third-party dependencies of your own project.
- Issues that need an already-compromised machine, browser or build.

## How releases are protected

- After each package's first version, releases are published from `main` by GitHub Actions with npm Trusted Publishing (OIDC). No npm token is stored anywhere.
- Releases made by the release workflow carry an npm **provenance** attestation linking them to their source commit. The first version of a package is published by hand, without one, because npm only allows Trusted Publishing for a package that already exists; later releases have it.
- Workflows use only GitHub's own `actions/*` actions, no third-party ones.
- The package has **no runtime dependencies** and no native binaries.
- Commits must be signed off under the Developer Certificate of Origin, and CI checks every commit in a pull request.

## A security review has been done, and a second is wanted

Before the first release, the runtime, the command and the Vite plugin were reviewed for security. It found and fixed two security problems: CSS functions that take a URL without `url(` (`image-set()`, `src()`) bypassed the runtime's block, and an allow-list entry such as `https://cdn.example.com` also matched `https://cdn.example.com.evil.net`. It also found and fixed three bugs that are not security problems (a plugin that overrode the user's dev port, a stale cache after editing a stylesheet, and class names such as `constructor` being treated as components). That is one review, from inside the project. A review by someone outside it would be welcome.
