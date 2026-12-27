---
title: "One idea, start to finish"
date: 2026-12-07
summary: "How one idea, giving each coding session only the context for the app it touches, went from a review of ideas to a flag-gated rollout."
state: mock
---
## The path

<div style="overflow-x:auto">
<svg data-testid="story-diagram" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 420" role="img" aria-labelledby="t d" font-family="system-ui, sans-serif" font-size="13">
  <title id="t">One idea through the harness</title>
  <desc id="d">An idea moves through planning, interview, a chain of build sessions, isolated workspaces, guards and a judge, then merges and ships. The result changes what context the next session loads.</desc>
  <defs>
    <marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" fill="#555"/>
    </marker>
  </defs>
  <!-- layer bands -->
  <rect x="10" y="10" width="740" height="70" rx="8" fill="#eef3fb" stroke="#9db4d8"/>
  <rect x="10" y="95" width="740" height="110" rx="8" fill="#f1f7ee" stroke="#a6c79a"/>
  <rect x="10" y="220" width="740" height="85" rx="8" fill="#fbf1e8" stroke="#d9b48c"/>
  <rect x="10" y="320" width="740" height="90" rx="8" fill="#f4eefb" stroke="#bda3d8"/>
  <text x="22" y="30" font-weight="600" fill="#2b4a7a">Owner</text>
  <text x="22" y="115" font-weight="600" fill="#2f5a22">Agents</text>
  <text x="22" y="240" font-weight="600" fill="#7a4a1c">Guards</text>
  <text x="22" y="340" font-weight="600" fill="#5a2f7a">Services</text>
  <!-- owner layer -->
  <rect x="120" y="28" width="150" height="40" rx="6" fill="#fff" stroke="#5b7fb8"/>
  <text x="195" y="52" text-anchor="middle">Idea and card review</text>
  <rect x="300" y="28" width="150" height="40" rx="6" fill="#fff" stroke="#5b7fb8"/>
  <text x="375" y="52" text-anchor="middle">Interview decisions</text>
  <rect x="580" y="28" width="150" height="40" rx="6" fill="#fff" stroke="#5b7fb8"/>
  <text x="655" y="52" text-anchor="middle">Outcome review</text>
  <!-- agents layer -->
  <rect x="120" y="120" width="130" height="40" rx="6" fill="#fff" stroke="#6aa55a"/>
  <text x="185" y="144" text-anchor="middle">Refine, plan</text>
  <rect x="290" y="120" width="130" height="40" rx="6" fill="#fff" stroke="#6aa55a"/>
  <text x="355" y="144" text-anchor="middle">Slice chain</text>
  <rect x="460" y="120" width="130" height="40" rx="6" fill="#fff" stroke="#6aa55a"/>
  <text x="525" y="144" text-anchor="middle">Own workspace</text>
  <rect x="290" y="165" width="130" height="32" rx="6" fill="#fff" stroke="#6aa55a"/>
  <text x="355" y="186" text-anchor="middle" font-size="12">Cheap model builds</text>
  <rect x="460" y="165" width="130" height="32" rx="6" fill="#fff" stroke="#6aa55a"/>
  <text x="525" y="186" text-anchor="middle" font-size="12">Context, memory</text>
  <!-- guards layer -->
  <rect x="120" y="245" width="150" height="40" rx="6" fill="#fff" stroke="#c98f55"/>
  <text x="195" y="269" text-anchor="middle">Guards fail closed</text>
  <rect x="300" y="245" width="150" height="40" rx="6" fill="#fff" stroke="#c98f55"/>
  <text x="375" y="269" text-anchor="middle">Red proof, lint checks</text>
  <rect x="480" y="245" width="150" height="40" rx="6" fill="#fff" stroke="#c98f55"/>
  <text x="555" y="269" text-anchor="middle">Stop judge</text>
  <!-- services layer -->
  <rect x="120" y="345" width="150" height="40" rx="6" fill="#fff" stroke="#a07cc4"/>
  <text x="195" y="369" text-anchor="middle">Merge to main</text>
  <rect x="300" y="345" width="150" height="40" rx="6" fill="#fff" stroke="#a07cc4"/>
  <text x="375" y="369" text-anchor="middle">Beta, nightly promote</text>
  <rect x="480" y="345" width="250" height="40" rx="6" fill="#fff" stroke="#a07cc4"/>
  <text x="605" y="369" text-anchor="middle">Launcher restart, flag-gated rollout</text>
  <!-- arrows -->
  <path d="M195 68 V120" stroke="#555" fill="none" marker-end="url(#a)"/>
  <path d="M250 140 H290" stroke="#555" fill="none" marker-end="url(#a)"/>
  <path d="M375 68 V120" stroke="#555" fill="none" marker-end="url(#a)"/>
  <path d="M420 140 H460" stroke="#555" fill="none" marker-end="url(#a)"/>
  <path d="M525 160 V165" stroke="#555" fill="none"/>
  <path d="M355 197 V245" stroke="#555" fill="none" marker-end="url(#a)"/>
  <path d="M450 265 H480" stroke="#555" fill="none" marker-end="url(#a)"/>
  <path d="M195 285 V345" stroke="#555" fill="none" marker-end="url(#a)"/>
  <path d="M270 365 H300" stroke="#555" fill="none" marker-end="url(#a)"/>
  <path d="M450 365 H480" stroke="#555" fill="none" marker-end="url(#a)"/>
  <path d="M730 365 H745 V48 H730" stroke="#555" fill="none" stroke-dasharray="4 3" marker-end="url(#a)"/>
  <text x="560" y="312" font-size="12" fill="#444">Next session loads the new context</text>
</svg>
</div>

## Beats

<ol>
<li data-testid="story-beat" id="card-review"><strong>Card review and backtesting:</strong> The owner gave verdicts on best-practice cards (approve, reject, split) rather than a design. Each card's claim was tried on throwaway fixtures before it was adopted, and the trials overturned some assumptions.</li>
<li data-testid="story-beat" id="nesting"><strong>Nesting decision:</strong> Interview decision: apps nest physically, and topics several apps share become domains.</li>
<li data-testid="story-beat" id="flag-rollout"><strong>Flag-gated rollout:</strong> Selective loading went on first for slice-runner sessions, then for all sessions.</li>
</ol>

## The story

<p class="slot" data-testid="copy-slot">[Slot: the owner's copy. The context-packs idea.]</p>
