import { createRoot } from 'react-dom/client'
import './fonts.css'
import './ui/game.css'
import './ui/menu.css'
import './ui/creator.css'
import './ui/journal.css'
import './ui/atlas.css'
import { boot } from './data/store'
import { loadSprites } from './art/layers'
import { App } from './ui/App'
boot()
void loadSprites().then(() => createRoot(document.getElementById('root')!).render(<App />))
