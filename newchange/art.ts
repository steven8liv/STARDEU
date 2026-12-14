// One symbol per logical pixel. 1–5 are the dye ramp, from shadows to highlights.
// Edges, metal, glass, trim, skin and leaves keep their own palette.
const fixed = {
  k: '#39172a',
  n: '#201b36',
  b: '#682730',
  u: '#9c441f',
  a: '#e7811d',
  y: '#ffc735',
  Y: '#ffed80',
  w: '#fff9dc',
  f: '#ffdfa3',
  t: '#d69869',
  m: '#a08791',
  s: '#5b475e',
  d: '#36304d',
  i: '#ded7d1',
  v: '#b2f4ff',
  j: '#5db9ed',
  o: '#3871bf',
  l: '#213d77',
  r: '#ab1239',
  p: '#ed2944',
  P: '#ff7862',
  R: '#710f33',
  G: '#1b5036',
  g: '#208340',
  h: '#73c632',
  H: '#c9ed53',
}
function art(color: string, design: string) {
  const lines = design.trim().split(/\s+/)
  const width = Math.max(...lines.map((line) => line.length))
  if (width > 16 || lines.length > 16) throw new Error('Artwork exceeds the 16 × 16 grid')
  const left = '.'.repeat(Math.floor((16 - width) / 2))
  const rows = Array<string>(16).fill('................')
  lines.forEach(
    (line, i) => (rows[i + Math.floor((16 - lines.length) / 2)] = (left + line).padEnd(16, '.')),
  )
  return { color, rows }
}
export const motifs = {
  dresser: art(
    '#cd6924',
    `
.....kkkkkk.....
....kuYyyyuk....
.kkkay4433uakkk.
kYyyaauuuuaaayak
kbuubbbbbbbbubuk
.k54aaa11aaa43k.
.k4ubb212bbu32k.
.k4u4321234u32k.
.k4u33y11y3u32k.
.k4u33YkkY3u32k.
.k4u4321233u32k.
.k4u3321223u32k.
.k4ubb212bbu32k.
.k3aaa212aaa22k.
.kubbbbbbbbbbuk.
..kkk......kkk..
`,
  ),
  car: art(
    '#ed3043',
    `
....kkkkkkkk....
...kP5544432k...
..kP3RRRRRR32k..
..kRlvwwvjjoRk..
.kkRlwvvjvjoRkk.
ksiRlvjjvjoorisk
.kP33PPPP33332k.
kP5P2r3333r2P32k
k3wwyr2222ryww2k
k2fyakdssdkayf1k
k11R1kddddk1R11k
ksiiimwwwwmiiisk
.nssnnkkkknnssn.
.nddn......nddn.
.nnnn......nnnn.
`,
  ),
  handbag: art(
    '#c95b2b',
    `
.....kkkkkk.....
....ku4ff3uk....
...k4ukkkk23k...
...k3k....k2k...
..kbukkkkkkubk..
.kty4444444ay2k.
.k433333333332k.
kb4333byyb3332bk
k43b22bYfb22213k
k53bbbkaykbbb13k
k433332bb233322k
k43u33333333222k
k32222222222211k
.k111111111111k.
..kkkkkkkkkkkk..
`,
  ),
  vegetable: art(
    '#75bd39',
    `
..........GGG...
..GGGG...G4h3G..
.G4hh3G.GhhH3GG.
GhhHhggGhhH3gGgG
Gh3HhgG3hH3ggGgG
Gg33H3GgHHgh3ggG
.GggHgggH33g3gG.
..Gg3HgHHgghgG..
...GgHywHghgG...
....GHwfHHGG....
...GHwwHwHG.....
...GwwHwwHG.....
...GHwHwHhG.....
....GHHHhG......
.....GGGG.......
`,
  ),
  top: art(
    '#1aa59b',
    `
....kk....kk....
..k454kkkk443k..
.k443541115332k.
k44333455433332k
k43323333332332k
k33223333111222k
.k221333354312k.
..kk333333421k..
...k433333332k..
...k433333332k..
...k333333322k..
...k222333222k..
....k1111111k...
.....kkkkkkk....
`,
  ),
  dress: art(
    '#eb3452',
    `
....kk....kk....
...k45kkkk43k...
...k4w5115w3k...
...k34wwww32k...
....k344332k....
....k233322k....
....kayYYyak....
...k44332332k...
..k5433233332k..
..k4334332332k..
.k443343323332k.
.k333243322332k.
k44322433222322k
k22kk243321kk11k
.kk..k2222k..kk.
......kkkk......
`,
  ),
  shirt: art(
    '#508bdd',
    `
....kkkkkk....
...kwffftfk...
.kkww1111wwkk.
k54wwf11fww43k
k432wwffww232k
k432212212232k
k43333kw33232k
k433332333332k
k33333kw33332k
k333332333332k
k33333kw33322k
k322222222221k
k211111111111k
.kkkkkkkkkkkk.
`,
  ),
  coat: art(
    '#eb8b22',
    `
.....kkkkkk.....
....k544433k....
..kk43bbbu32kk..
.k5433twwt3322k.
.k43312ff21332k.
k44323kwwk32332k
k4332k2ww223332k
k4332bkwwk22332k
k43222kwwk22322k
k432bk2ww2k1122k
k33222kwwk24522k
k222bk2ff223322k
k44122kttk22232k
.kk111kbbk111kk.
...kkk....kkk...
`,
  ),
  pants: art(
    '#3c62ad',
    `
..kkkkkkkkkk..
.k44334yy4332k
.k21111ba1111k
.k45a332233a2k
.k4a33223332ak
.k33332123332k
.k43321123332k
.k4331kk13332k
k43332kk233322k
k4332k..k23322k
k3332k..k23322k
k3322k..k22322k
k5544k..k44542k
k2111k..k11112k
.kkkk....kkkk.
`,
  ),
  shoe: art(
    '#d92c41',
    `
.........kk..kk.
........k43kk43k
.......kww43332k
.....kk34ww3322k
....kww43333221k
...k33ww33221ffk
.kkww333221ffwwk
kwwwffwwwwwbbttk
kfttttbbbbtwwwwk
.kfwwwwwwwwwwtk.
..kkkkkkkkkkkk..
`,
  ),
  glasses: art(
    '#e59c24',
    `
...kkkk..kkkk...
..k5YY4kk5YY4k..
.k4vwj32k4vwj3k.
kY3wjjoYy3wjjo3k
k43vjoo113vjo32k
.k3jjo2kk3jjo2k.
..k332k..k332k..
...kkk....kkk...
`,
  ),
  watch: art(
    '#ab4d25',
    `
...kkkkkk...
..k444333k..
..k322222k..
..k3aYYa2k..
.kaywfftyak.
kaYwwkfftyak
kywwfkfwffuk
kywwfkkfftyk
kaffkfffftak
.katfffftak.
..kbyaaybk..
..k322222k..
..k433332k..
..k222221k..
...kkkkkk...
`,
  ),
  laptop: art(
    '#399ae5',
    `
..nnnnnnnnnnnn..
.nwiiiiiiiiiiin.
.niddddddddddmn.
.nid45ww45332mn.
.nid5ww453332mn.
.nidww4533322mn.
.nidw45333222mn.
.nid433332221mn.
.niddddddddddmn.
.nsiiiiiiiiiisn.
nidmsmsmsmsmsmin
niisddddddddsiin
nwwwwwmmmwwwwwin
.nssssssssssssn.
..nnnnnnnnnnnn..
`,
  ),
  phone: art(
    '#6054ae',
    `
.nnnnnnnn.
nissssssmn
nsddmmddsn
nd111111dn
nd34v433dn
nd4v4333dn
ndv43342dn
nd433423dn
nd334232dn
nd342322dn
nd423222dn
nd232221dn
nd111111dn
nsddmmddsn
nsssssssdn
.nnnnnnnn.
`,
  ),
  headphones: art(
    '#5e4a91',
    `
.....nnnnnn.....
...nm5444433n...
..n4432222222n..
.n4311nnnn1122n.
.n32n......n12n.
n43n........n12n
n42nnn....nnn12n
n3n443n..n433n2n
nnm432n..n432mnn
niw332n..n432min
nii332n..n332min
nm4322n..n332msn
.nm221n..n221sn.
..n11n....n11n..
...nn......nn...
`,
  ),
  camera: art(
    '#ab542c',
    `
.....nnnnn......
.nn.nwiimn......
nwwnnssssnnnnnn.
niiiiiiiiiisddsn
nwwiiinnnniismdn
n433inisddnmmmmn
n433msljolsm332n
n432slnvvols332n
n432slnjolns332n
n3322sllnls2322n
n22221ssss12211n
niiiimnnnnmiiimn
.nnnnnnnnnnnnnn.
`,
  ),
  bag: art(
    '#6a6598',
    `
.....kkkkkk.....
....kuyyyauk....
...kkukkkuukk...
..k5544444432k..
..k4333333322k..
..k3332222221k..
.kk1ya1111ay1kk.
k431Yy2222yY132k
k43211111111232k
k43154444443132k
k431byyyyyaa132k
k32143333332122k
k21133222221111k
.kk2111111112kk.
...kkkkkkkkkk...
`,
  ),
  boot: art(
    '#a74b28',
    `
.......kkkkkkk.
......kYffffftk
......kbuubbbbk
.......k433332k
.......k4ua332k
.......k4Yb332k
......k43ua332k
.....k443yb322k
....ku333ua322k
..kk43333yb222k
.k543332222211k
k43332211111bbk
k2111bbbuubbkkk
.kbbkkkkkkbbbk.
..kk......kkk..
`,
  ),
  sweater: art(
    '#e78b33',
    `
.....kkkkkk.....
....k543432k....
..kk42kkkk23kk..
.k543433334332k.
.k433333333332k.
k44323455432332k
k4332w4ww4w2332k
k4332fw44wf2332k
k43222333322232k
k432k333333k232k
k432k433332k232k
k322k333332k222k
k212k242423k121k
.kkk12222221kkk.
....kkkkkkkk....
`,
  ),
  skirt: art(
    '#8560ad',
    `
...kkkkkkkk...
..k44554433k..
..k212ay122k..
..k44333332k..
..k43433432k..
.k4334334332k.
.k4332332432k.
.k4332332232k.
k433423332432k
k433423332432k
k321211221212k
kffwffwffwfftk
.kkkkkkkkkkkk.
`,
  ),
  scarf: art(
    '#d9383d',
    `
..kkkkkkkkkk..
.k5432211122k.
k443344444332k
k334455444332k
k233333333322k
.k2222233221k.
..k33112221k..
..k43k.k432k..
..k43k.k432k..
..k43k.k432k..
..kffk.kfftk..
..k32k.k322k..
..kkkk.kkkkk..
..k.k..k.k.k..
`,
  ),
  ring: art(
    '#5ba3ee',
    `
....kkkkkk....
...k5ww543k...
..k55443332k..
..k43233221k..
.kYak2111kyak.
kyfaybbbbyyak
kYak......kayk
kYak......kauk
kyaak....kaayk
.kyuukkkkauuk.
.kfyuaaaayyuk.
..kYyyyyyauk..
...kuuuuuuk...
....kkkkkk....
`,
  ),
  book: art(
    '#237c89',
    `
..kkkkkkkkkkk.
.k54444444432k
k432333333332k
k3423Yyyyyy32k
k4323ywwwwy32k
k3323yaaaay32k
k332333333332k
k332333333332k
k332333333332k
k332222222222k
k21kkkkkkkkkkk
k1twwwwwprwwk.
k2fffftfprffk.
.kkkkkkkprkkk.
........rk....
`,
  ),
  apple: art(
    '#ef3042',
    `
...........GGG.
....bb...GGhhG.
.....ub.GhHgG..
......bGggGG...
..kkkkbG.kkk...
.k4433kk3433k..
k45ww44333332k.
k4ww4333333322k
k3543333333322k
k4333333333221k
k3333333332221k
.k33333332221k.
.k23333222211k.
..k222211111k..
...kkk..kkkk...
`,
  ),
  cap: art(
    '#337abb',
    `
.....kkk.......
...kk454kkk....
..k544344332k..
.k44334333332k.
.k4333433ww32k.
k43333433yw322k
k4333323333322k
k3322221111111k
.k211154444433k
..kk4433333332k
....k222222211k
.....kkkkkkkkk.
`,
  ),
  meal: art(
    '#327bc9',
    `
......kkkk.....
...kkkwwwwkk...
..kwwfwffwfwk..
.kwwfwfwwwwffk.
kwwwwfwwfwfftkk
kfffwtffttffttk
k5455555555543k
k3323323323322k
.k43w33w33w32k.
.k43333333222k.
..k332222221k..
...k1111111k...
....k43332k....
....kkkkkk.....
`,
  ),
  medicine: art(
    '#d04c47',
    `
..kkkkkkkk..
.k544444432k
.k343434322k
..k1111111k.
..kffwwwftk.
.kwwwwwwfftk
kwwfffffffmk
kwfww33wwffk
kwfw3333wffk
kwfww33wwffk
kwfwwwwwwffk
kfftttttttmk
k4333333322k
.k22222221k.
..kkkkkkkk..
`,
  ),
  toiletries: art(
    '#4bb1a4',
    `
.....kkkkkkkk.
....kwiiiiiink
....knsmnkkkkk
.....kiik.....
....k4332k....
....k2221k....
..kk544433kk..
.k5433333322k.
k453333333322k
k4533ffff3322k
k433fw55wf322k
k433fwwwff322k
k4333fttf3322k
k333333332222k
.k2222222211k.
..kkkkkkkkkk..
`,
  ),
}

export type Motif = keyof typeof motifs
export function isMotif(key: string): key is Motif {
  return Object.hasOwn(motifs, key)
}
export function inks(key: Motif, color?: string): Record<string, string> {
  const base = key === 'vegetable' ? motifs[key].color : (color ?? motifs[key].color)
  function mix(to: string, amount: number) {
    return (
      '#' +
      [1, 3, 5]
        .map((i) =>
          Math.round(
            Number.parseInt(base.slice(i, i + 2), 16) * (1 - amount) +
              Number.parseInt(to.slice(i, i + 2), 16) * amount,
          )
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
    )
  }
  return {
    ...fixed,
    1: mix('#310b38', 0.66),
    2: mix('#430c35', 0.36),
    3: base,
    4: mix('#fff388', 0.28),
    5: mix('#ffface', 0.64),
  }
}
