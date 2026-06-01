# LightGuard AI

LightGuard AI is a read-only blockchain safety dashboard for checking wallet, token, and contract addresses before interacting with them.

Live app:
https://lightguard-ai.netlify.app/

GitHub:
https://github.com/emprex/lightguard-ai

## Safety warning

LightGuard AI is read-only.

It does not ask for seed phrases, private keys, wallet signatures, token swaps, or fund transfers.

Always verify contract and token addresses from official sources before interacting with smart contracts.

## Features

- Address scanner
- Invalid address detection
- Zero address detection
- Explorer API layer
- Explainable risk score
- Confidence score
- Recommended action
- Local watchlist
- Watchlist search and filters
- Backup export and import
- Supabase login
- Supabase cloud sync
- Cloud scan history
- Official address verification
- Security checklist
- Release checklist
- Netlify deployment

## Tech stack

- React
- Vite
- JavaScript
- Tailwind CSS
- ethers.js
- lucide-react
- Supabase
- Netlify

## Local setup

Install dependencies:

npm install

Run the app:

npm run dev

Open:

http://localhost:5173/

## Build

npm run build

## Netlify deployment

Build command:

npm run build

Publish directory:

dist

## Supabase tables

The app uses:

- watchlist_items
- scan_history_items

Both tables should have Row Level Security enabled.

## Security principles

- Read-only by default
- No wallet signing
- No private key handling
- No seed phrase collection
- No unverified official addresses hardcoded
- Local-first watchlist
- Optional Supabase cloud sync
- Manual verification encouraged

## Disclaimer

LightGuard AI is an educational and informational tool.

It does not provide financial advice, legal advice, or a full smart contract audit.
