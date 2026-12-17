# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Node.js with SQLite. The user chose this over a Python server and over a static site. One local process stores gatherings, people, exclusions, and draw results in a file on the host machine. Cloudflare Tunnel (`cloudflared`) is how phones on the internet reach that process. The app does not use a hosted database, accounts, or email delivery.

## Users

One family member organizes the Secret Santa from their own computer. The rest of the family joins from a phone, usually by opening a link sent in a chat. They do this once, often away from home, and they do not want an account.

## Product Purpose

Run one family Secret Santa so the draw stays a surprise. The organizer enters the names and the exclusions. Each person draws their own match from a private link. The draw is finished when the last person has drawn. Success means the matching is fair, always completable, and invisible to everyone except the person who drew.

## Positioning

The matching is solved on the family's own computer, and each person draws for themselves, so the organizer never receives a list of who is buying for whom. A private link is the only way in. Nothing is emailed, and nothing is copied to another server.

## Operating Context

The organizer starts the Node server on their PC and exposes it with a Cloudflare Tunnel. Relatives open their link in a mobile browser. There is no login. The gathering lives in a SQLite file on that PC. While the PC or the tunnel is off, the links do not open.

## Capabilities and Constraints

- Create a gathering, give it a name, and add people by name only.
- Set exclusions: one person can be blocked from drawing more than one other person. A couple is stored as both directions.
- Nobody can draw their own name. A started draw must always be finishable, including when the group has an odd number of people.
- Each person gets an unguessable private link. They draw once from that link. Reopening the link shows the same match and nothing else.
- The organizer can see who has drawn and who has not, and can copy a link again. The organizer cannot see any match.
- Names and exclusions can change only before anyone has drawn. The first draw locks the roster, because a later edit could make the remaining draw impossible.
- Wish lists, a party date, a gift budget, and anonymous notes are out of this version. The user declined them.
- The match must stay readable if motion is reduced or unavailable. Animation is the draw, not the only way to learn the name.
- Open: what the gathering is called in the interface. No product name was chosen.

## Brand Commitments

Functional reference only: [drawnames.in/secret-santa-generator](https://www.drawnames.in/secret-santa-generator). Take the job (names, exclusions, invite by a link the organizer sends, each person draws their own name). Do not take its visual identity. The user asked for the strongest animation and UX the draw itself can carry.

## Evidence on Hand

No family names, photos, logos, or earlier draws were provided. Do not present sample relatives as if they were the user's family.

## Product Principles

1. The surprise is the product. A screen that shows a match to anyone but the person who drew it has failed.
2. One sitting for the organizer, one tap for everyone else. A phone on a slow connection is the normal case.
3. The draw is fair and always finishes. Nobody starts over because the last name was their own.
4. The data stays on the machine that is hosting. The tunnel is a door, not a second copy.
5. The reveal is an event the person can replay by opening the link, and the name is still there when the animation is done.
