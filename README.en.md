# STARDEU

[简体中文](README.md) · [Architecture](docs/ARCHITECTURE.md) · [Data model](docs/DATA.md) · [Roadmap](ROADMAP.md)

Press **E** to open a character sheet for your real life. Add an old jacket, wear it on your pixel avatar and save the day you moved to a new city. Open that moment years later to see your outfit, belongings and notes as they were recorded.

![The STARDEU inventory and equipment screen](docs/screenshots/inventory.png)

## Run locally

Use Node.js 22.13 or newer with npm. From the project root, run the following commands.

```sh
npm ci
npm run build
npm start
```

Open [the local app](http://127.0.0.1:48157/). Keep the same browser, host and port to access the same data. Use `npm run dev` for development. No account, server database or paid service is required. The first release has a Simplified Chinese interface.

## Take a tour

1. On the [character screen](docs/screenshots/creator.png), enter your name under 名字 and press OK. Choose 下次直接进入 to skip the form on future launches. Each new character receives 15 parsnip seeds once. Existing archives stay unchanged. Dates accept 6/5/16 for 2006 and 99/11/2 for 1999. Use four digits for future expiry years.
2. Choose 体验示例 for the separate demo with one stack of 15 parsnip seeds, a skill, a contact and an achievement. Click an empty cell to add a belonging. Open 衣柜 to add clothes.
3. The ten tabs are Inventory, Skills, Social, Map, Wardrobe, Special Items and Powers, Achievements, Animals, Vehicles and Settings. Open [Map](docs/screenshots/map.png) to start a city journal. Choose 设置 → 人生演变 to revisit an earlier version and 返回现在 to resume editing.
4. Switch archives using the top-right selector. Older demos are still available from the demo selector. The original personal database stays in place.

| Inventory on mobile | Character profile |
| --- | --- |
| <img src="docs/screenshots/mobile.png" width="280" alt="Mobile inventory"> | <img src="docs/screenshots/profile.png" width="280" alt="Mobile profile"> |

## Features

- Select Qingdao to add visits, dates, notes and photos. The preset starts with zero visits. Use the plus button to create a city and attach a map. Historical versions are read-only.
- With the optional local artwork, the creator uses four-direction sprites, including 74 hairstyles, 303 shirt entries, 18 bottom entries and 31 accessory options. The item editor offers 122 hats and 18 boot palettes. The portable edition preserves the choices in backups and uses built-in graphics. The local sprites and Qingdao illustration are excluded from source archives.
- Customize the avatar, birthday, appearance, work, location and goals. Age and days lived follow local calendar dates.
- Customize [skills](docs/screenshots/skills.png) with an icon, color and proficiency level. Give [contacts](docs/screenshots/social.png) a portrait, a relationship and up to ten hearts. Track up to 30 [achievements](docs/screenshots/achievements.png) with star icons and completion dates.
- Manage belongings with 26 common icons, custom thumbnails, photos, locations, tags, warranty dates and personal stories. Track sold, gifted, lost and retired items in a historical catalog.
- Combine 24 basic choices across 12 equipment slots. Save looks and record one outfit per day. Updating a day replaces the previous record without double counting.
- Use the wooden plus to add animals, credentials and vehicles. Hide the Animals and Vehicles tabs independently in Settings without deleting records. Gift checks reset on Sundays and conversation checks reset daily.
- Click a skill segment or heart to assign a level. Click the current level again to reset it. Every ten combined skill points add a mastery level.
- Track manually entered funds, valuations, depreciation, maintenance, sale proceeds and cost per use. Enter totals for an entire stack. Currency preferences only change the displayed unit.
- Replay a day or an individual revision. Named moments pin an existing revision and can include a photo and a note. Backdating a purchase affects ownership costs without rewriting older records.

![Wardrobe and outfit history](docs/screenshots/wardrobe.png)

[Item details](docs/screenshots/details.png) · [Assets](docs/screenshots/assets.png) · [Timeline](docs/screenshots/timeline.png)

## Controls and storage

Double-click funds, profile values or an item’s price to edit in place. On a phone, tap once. Press Enter or click away to save and Escape to cancel. Scroll through ten rows of twelve cells, three rows at a time. On phones, swipe horizontally inside the inventory to reveal the other six columns. Six quick slots flank your portrait. The profile view has all ten slots. Press / to search.

Total assets default to cash plus the estimated value of currently held items. Clear a manual total to resume automatic calculation.

Press E to toggle the panel and Escape to go back. Hover for a preview and drag to swap. On mobile, tap an item, hold to preview or drag, and swipe outside the grid to change tabs. The 换位 action lets you pick a destination in another row.

Production builds support offline use after the service worker has cached the application. On an iPhone, open a trusted HTTPS host in Safari and choose Add to Home Screen. A Mac loopback address is only reachable on that Mac.

**Export backups regularly.** In 设置 → 存储与备份, use 导出备份 to save the current archive, including all historical revisions and stored images. Use 导入备份 in the matching archive to restore it. Confirmation replaces that archive. Files are unencrypted. Keep them private. Clearing site data or losing the device can erase local records. Cross-device transfer is manual.

## Engineering

React, TypeScript, Vite, Zustand, Dexie, IndexedDB, Canvas and a service worker. Run `npm test` for domain and database tests. After `npx playwright install chromium webkit` and a production build, run `npm run e2e` and `npm run test:pages`. The GitHub Pages workflow requires a manual trigger.

[Development](docs/DEVELOPMENT.md) · [Test notes](docs/QA.md) · [Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md)

Repository screenshots use the portable build. Local reference material is excluded. The project code and original drawings use the [MIT license](LICENSE). The bundled Fusion Pixel font uses SIL OFL 1.1. See [credits](docs/ASSETS.md) and [notices](public/NOTICES.txt). STARDEU is an independent project.
