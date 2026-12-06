const base = 'https://images.unsplash.com/'

function unsplash(path: string, width = 1100) {
  return `${base}${path}?auto=format&fit=crop&w=${width}&q=80`
}

export const photos = {
  leopardHero: unsplash('photo-1615798763618-183906cd14b2', 1600),
  leopardMackSnow: unsplash('photo-1616398576767-25fecac6c9e4'),
  leopardTangerine: unsplash('photo-1576223205620-0e3aeaa1a84c'),
  leopardHypo: unsplash('photo-1512427798753-26b00d68772f'),
  leopardCrevice: unsplash('photo-1777577406535-24ec5391e4be'),
  leopardLog: unsplash('photo-1777577406551-cba747d3c107'),
  leopardPair: unsplash('photo-1762606774489-94d5316024f6'),
  leopardDriftwood: unsplash('photo-1761035912545-1ec51bbad426'),
  crestedGecko: unsplash('photo-1777458207992-a35712f25f3a'),
  ballPython: unsplash('photo-1585095595205-e68428a9e205'),
  ballPythonAlt: unsplash('photo-1585095595274-aeffce35511a'),
  beardedDragon: unsplash('photo-1619816128374-a6b4766ca92c'),
  beardedDragonAlt: unsplash('photo-1774546436052-6b36630ca170'),
  mealworms: unsplash('photo-1767166998528-c1ad5513facb'),
  dubiaRoach: unsplash('photo-1650111626924-aca4994f1eb8'),
  calciumPowder: unsplash('photo-1693996046865-19217d179161'),
  glassTerrarium: unsplash('photo-1579967327980-2a4117da0e4a'),
  plantedVivarium: unsplash('photo-1603676554283-efe0116cbfa6'),
  corkHide: unsplash('photo-1781286373673-750fc5d862d5'),
  heatLamp: unsplash('photo-1764026614419-2a2797a8b412'),
  thermometer: unsplash('photo-1610389337008-84e005329867'),
  ceramicBowl: unsplash('photo-1510035618584-c442b241abe7'),
  sprayBottle: unsplash('photo-1632243575963-3143700087ed'),
  plants: unsplash('photo-1615671525002-061ef615f19e'),
}

export const fallbackPhoto = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
    <rect width="800" height="600" fill="#EDF3E9"/>
    <g opacity="0.5" fill="none" stroke="#8FAF87" stroke-width="1.5">
      ${Array.from({ length: 14 }, (_, row) =>
        Array.from({ length: 18 }, (_, col) => {
          const x = col * 48 + (row % 2 === 0 ? 0 : 24)
          const y = row * 46 + 20
          return `<path d="M${x} ${y} a24 24 0 0 0 48 0" />`
        }).join(''),
      ).join('')}
    </g>
    <circle cx="400" cy="280" r="58" fill="#244B35" opacity="0.9"/>
    <path d="M382 296c0-18 8-31 18-31s18 13 18 31c0 12-8 20-18 20s-18-8-18-20Z" fill="#E8DCC5"/>
    <circle cx="386" cy="262" r="5" fill="#E8DCC5"/><circle cx="397" cy="257" r="5" fill="#E8DCC5"/><circle cx="409" cy="257" r="5" fill="#E8DCC5"/><circle cx="420" cy="263" r="5" fill="#E8DCC5"/>
    <text x="400" y="380" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="700" fill="#244B35">ReptiMart</text>
    <text x="400" y="406" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" fill="#6C756E">Foto produk belum tersedia</text>
  </svg>`,
)}`
