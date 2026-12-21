# One Packet, One Genius Upgrade — "Why This Packet?" for Wireshark

## The insight
Wireshark answers *what* a packet contains brilliantly, but not *why it exists*.
In real triage, an analyst clicks a retransmission, a RST, or a slow ACK and
asks three questions the packet list cannot answer: **What caused this?
What did it change? What happens next if I do nothing?**
Today they reconstruct that by hand: Follow TCP Stream (too much — thousands
of packets), stare at sequence numbers, and mentally simulate timers.
The unit of debugging is not the stream. It is the **causal chain around
one packet** — usually 3–7 packets.

## The upgrade: a Causality Ribbon in the packet list
Select any packet and press `Y` (or click the ◉ gutter icon). The row expands
in place — no new window, no lost context — into a three-part ribbon:

1. **Caused by** — the minimal set of earlier packets that explain this one,
   each with a one-line reason: e.g. `#1042 data seq 1460–2920 → unacked for
   212 ms → RTO fired`. Edges are labeled with the mechanism (ACK clocking,
   RTO, window update, TLS record boundary, DNS retry), not just "related".
2. **This packet changed** — a state diff, not a field dump:
   `snd.una 1460→2920 · cwnd 10→9 MSS (loss) · RTT sample 38 ms`.
   Only fields that actually changed versus the previous packet in the flow.
3. **Expect next** — the predicted next event with a deadline:
   `ACK for 2920 expected ≤ 40 ms, else another retransmission at +424 ms`.
   When the capture contains that packet, it is linked; when it doesn't,
   the absence itself is flagged — often the actual bug.

Two one-click actions sit on the ribbon:
- **Isolate chain** — applies a generated display filter showing only the
  causal subgraph (`frame.number in {…}`), typically <10 packets instead of
  a whole stream. Press again to restore the previous filter.
- **Copy evidence** — copies a plain-text 5-line summary (packet, cause,
  state diff, expectation, filter) for a ticket or chat. No screenshot needed.

## Why it fits the real workflow
- Triage starts from one suspicious packet; the ribbon keeps the analyst in
  the list, in flow, at keyboard speed (`Y`, `↑/↓` moves the ribbon).
- "Expect next / absent" turns Wireshark from a recorder into a checker:
  missing ACKs, missing FINs, and unanswered DNS become visible as gaps,
  which is how outages actually present.
- Evidence copy matches how findings are really shared — pasted into tickets.

## Feasibility
No new dissection needed. Wireshark already computes the inputs:
`tcp.analysis.*` flags, relative seq/ack, RTT and RTO estimates, window
tracking, request/response pairing (`http.request_in`, `dns.flags.response`,
TLS record layering). The ribbon is a presentation + graph layer:
- Build edges from existing analysis fields and per-flow state the TCP
  dissector already maintains; cap the chain at depth 3 / 7 packets.
- State diff = compare the flow's tracked variables before/after this frame,
  which the dissector already snapshots for expert info.
- Implementable as a Qt packet-list delegate + a `tap` listener, or first as
  a Lua plugin prototype; zero changes to capture or dissection paths,
  works on saved pcaps, fully offline.

## What it deliberately does not do
No AI summaries, no cloud, no scoring black box. Every claim on the ribbon
links to the packet and field that justify it — auditable like the rest of
Wireshark. If the cause is ambiguous, it shows both candidates ranked by
timing fit instead of guessing.

## Prototype
`index.html` — a self-contained interactive mock: click packet #1048 (the
retransmission) or any row, toggle **Isolate chain**, and copy the evidence
summary. It demonstrates the exact interaction proposed above.

![make.fun](https://make.fun/badge/u-bryanphan-one-packet-one-genius-upgrade-2ed9c040.svg)
![rank](https://make.fun/badge/u-bryanphan-one-packet-one-genius-upgrade-2ed9c040/liu15318784961-hash/makefun-wireshark/rank.svg)
![reward](https://make.fun/badge/u-bryanphan-one-packet-one-genius-upgrade-2ed9c040/liu15318784961-hash/makefun-wireshark/reward.svg)

Bounty: https://make.fun/bounty/u-bryanphan-one-packet-one-genius-upgrade-2ed9c040

[make.fun bounty](https://make.fun/bounty/u-bryanphan-one-packet-one-genius-upgrade-2ed9c040)
