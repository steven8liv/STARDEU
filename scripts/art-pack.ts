import { farmerPack } from './farmer-pack.ts'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import type { Plugin } from 'vite'

// Bind only the supplied, explicitly named files. A checkout with no art pack
// and every Pages build use the repository's drawing code.
export function artPack(): Plugin {
  let building = false
  const virtual = 'virtual:local-art'
  const folder = 'references.local/Stardew-E-Menu/'
  const pack = 'references.local/StardeU-Art/'
  const names: Record<string, string> = {
    inventory: folder + '01-inventory/03-parts-12.png',
    outfits: folder + '01-inventory/05-companions.png',
    qingdao: pack + '04-Qingdao/Qingdao.png',
    spirit: pack + '02-Skills/01-six-stars.png',
    house: pack + '02-Skills/02-farmhouse.png',
    star: pack + '02-Skills/03-mastery.png',
    tree: pack + '02-Skills/04-tree.png',
    gold: pack + '02-Skills/06-gold-star.png',
    gift: pack + '03-Social/01-gift.png',
    chat: pack + '03-Social/02-bubble.png',
    checkbox: pack + '03-Social/03-checkbox.png',
    creator: '微信图片_20261214101718_11_106.jpg',
    awards: '微信图片_20261214101719_12_106.jpg',
    skills: folder + '03-panels/02-skills-zh.png',
    panel: folder + '03-panels/04-special.png',
    ...Object.fromEntries(
      [
        '01-inventory',
        '02-skills',
        '03-social',
        '04-map',
        '06-animals',
        '07-powers',
        '08-collections',
        '09-options',
      ].map((name, i) => ['tab' + i, folder + '02-tabs/' + name + '.png']),
    ),
  }
  return {
    name: 'local-art',
    configResolved(config) {
      building = config.command === 'build'
    },
    resolveId(id) {
      if (id === virtual) return '\0' + virtual
    },
    load(id) {
      if (id !== '\0' + virtual) return
      if (process.env.GITHUB_ACTIONS || process.env.BASE_PATH || process.env.STARDEU_PORTABLE)
        return 'export const pack=null; export default {}'
      const entries = Object.entries(names).filter(([, path]) => existsSync(resolve(path)))
      const atlas = farmerPack(pack)
      let sprites = 'null'
      if (atlas) {
        const { png, ...catalog } = atlas
        const url = building
          ? 'import.meta.ROLLUP_FILE_URL_' +
            this.emitFile({ type: 'asset', name: 'atlas.png', source: png })
          : JSON.stringify('data:image/png;base64,' + png.toString('base64'))
        sprites = '{src:' + url + ',...' + JSON.stringify(catalog) + '}'
      }
      return (
        entries
          .map(([key, path]) => 'import ' + key + ' from ' + JSON.stringify('/' + path + '?url'))
          .join('\n') +
        '\nexport const pack=' +
        sprites +
        ';\nexport default {' +
        entries.map(([key]) => key).join(',') +
        '}'
      )
    },
  }
}
