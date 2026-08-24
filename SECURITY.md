# Security policy

## Reporting a vulnerability

Open a [private advisory](https://github.com/go-mizu/shizuku/security/advisories/new).
Do not open a public issue.

You will get a first answer within three working days.

Shizuku is plain CSS with no build step and one development dependency.
There is not much attack surface here, which is one of the reasons it is built this way.

## What is in scope

Anything in the published package that runs.
There should be nothing, and a stylesheet that somehow executes is exactly the report we want.

Anything that lets CSS from here reach outside itself.
A `url()` that fetches from a host we do not control, a font load that leaks a reader's address to a third party, an `@import` of anything remote.

Anything that hides interface state from the reader.
A focus ring that a component can suppress, a disabled control that does not look disabled, a contrast pair that fails in a state the checker does not test.
These are accessibility problems and they are also security problems, because an interface that lies about its state is one somebody can use to mislead.

A supply-chain compromise in the published npm package, or in Stylelint reaching a released artefact.

## What is out of scope

CSS that a consumer can override, since that is what a design system is for.
A visual bug with no way to mislead a reader behind it.
A scanner report with no working demonstration.

## What happens next

We confirm we have it within three working days and say whether we agree.

A fix ships as a patch release, and go-mizu.dev picks it up on its next deploy.
An advisory is published for anything that reached a released version, and it credits you by whatever name you ask for, or by none.

## Supported versions

The latest published version.
This system exists to serve one site, so there is nothing to backport to.
