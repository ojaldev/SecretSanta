# Secret Santa

A family draw that stays on this computer. You add the names and the pairs who must not draw each other. Each person gets a private link, tears open their own parcel, and sees one name. The organizer page never shows who got whom.

## Run it

Node.js 22 or newer.

```powershell
npm start
```

Then open http://127.0.0.1:8787 on this computer.

The gathering is stored in `data/santa.sqlite`. Leave the window open while anyone still needs their link.

## Let the family open it

Install Cloudflare's tunnel client once:

```powershell
winget install --id Cloudflare.cloudflared
```

In a second window:

```powershell
cloudflared tunnel --url http://127.0.0.1:8787
```

Cloudflared prints an `https://….trycloudflare.com` address. Open **that** address on this computer, start the gathering, and copy the links from there. A link copied from `127.0.0.1` only works on this machine. The page says so when that is the case.

Send each person their own link. Do not send the home address in the family chat. Anyone with the home address can start a new gathering, but they cannot open yours.

The quick tunnel address changes each time you start cloudflared. A named tunnel keeps a stable address if you want the same link next year. While the computer is asleep or either window is closed, the links do not open.

## Host it on Railway

The service listens on `0.0.0.0` and Railway's `PORT` when Railway sets `RAILWAY_ENVIRONMENT`. On this computer it still listens on `127.0.0.1`.

1. In the Railway project, deploy this repo. The Dockerfile uses Node 22.14, which this app needs for its built-in SQLite.
2. Add a volume and mount it at `/data`. Railway then sets `RAILWAY_VOLUME_MOUNT_PATH`, and the draw is stored at `/data/santa.sqlite`. Without that volume, the next deploy erases the draw.
3. Give the service a public domain. Open that domain, start the gathering, and keep the organizer address. The public home page does not list gatherings.

`SANTA_DB` can name a different database file. `HOST` can override the listen address. A volume cannot be shared by more than one replica, so leave the service at one instance.

## What the draw will and will not do

- Nobody draws their own name.
- A couple is kept apart in both directions. A rule that would make a fair draw impossible is refused.
- The list locks after the first person tears their parcel.
- Opening the same link again shows the same name.
- Wish lists, a party date, and a budget are not part of this version.

## Checks

```powershell
npm test
```
