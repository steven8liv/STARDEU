import { baseProfile, id, type Revision } from '../domain/model'
import { starterSeeds, shift, today } from '../domain/rules'

export function demo(day = today()): Revision[] {
  const first = shift(day, -30)
  const seeds = starterSeeds(first)
  const profile = {
    ...baseProfile,
    name: '小满',
    job: '插画师',
    home: '晴风大学',
    favoriteThing: '画画',
    shirt: 0,
    bottoms: 0,
    pantsColor: '#334f9c',
    pet: '猫' as const,
  }
  return [
    {
      id: id(),
      seq: 1,
      day: first,
      time: '09:30',
      label: '初次启程',
      change: {
        profile,
        items: [seeds],
        funds: 120000,
        skills: [
          {
            id: id(),
            name: '绘画',
            level: 5,
            icon: 'pencil',
            color: '#e29226',
            note: '每天画一张小速写。',
          },
        ],
        people: [
          {
            id: id(),
            name: '小葵',
            relationship: '朋友',
            affinity: 6,
            note: '一起写生的朋友。',
            portrait: {
              ...baseProfile,
              name: '小葵',
              hair: '披肩长发',
              hairColor: '#aa5338',
              shirt: 3,
            },
          },
        ],
        achievements: [
          {
            id: id(),
            name: '第一本速写本',
            pos: 0,
            star: 1,
            note: '画满整整一本。',
            completed: first,
          },
        ],
      },
    },
  ]
}
