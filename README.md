# wikition

A packing and to-do list for a trip, with the amounts worked out.

**Use it: https://wikition.github.io**

- Built from your nights, weather, plans, transport and access to laundry
- Shows how each clothing amount was worked out
- Edit names and amounts, add your own items, remove what you don't need
- Your edits stay when you change the trip details
- Tick items off, print the list, or copy a link that contains it
- Saved in your browser. There is no server.

## How amounts work

- A trip has one more day than nights.
- Without laundry you pack for every day. With laundry you pack to reach wash day, plus one more set.
- Underwear and socks get one spare. Trousers and skirts are one for every three days of clothes.
- Regular medicine covers the whole trip plus two days.
- Amounts include what you wear to travel.

These are starting points, not rules. They live in `generate()` in `core.js`.

## Limits

- The list is for one person.
- It doesn't know visa, passport, health, baggage or battery rules. It reminds you to check them with official sources.
- A shared link holds the whole list, so anyone with the link can read it. Ticks are left out.

## Develop

```sh
npm test        # needs Node 20 or later
npm start       # http://localhost:8000
```

Not affiliated with Wikipedia, Wiktionary or the Wikimedia Foundation.

## License

MIT
