declare module 'virtual:local-art' {
  const art: Partial<Record<string, string>>
  export const pack: null | {
    src: string
    slots: Record<string, [number, number]>
    skin: string[][]
    boot: string[][]
    hair: { offset: number; modes: Record<string, [string | null, boolean]> }[]
    hats: string[]
    shirts: [string, boolean][]
  }
  export default art
}
