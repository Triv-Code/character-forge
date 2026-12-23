import { deriveCharacter } from '@character-forge/rules'

import { characters, content } from './data'
import { Footer } from './Footer'

export function App() {
  return (
    <>
      <main>
        <h1>Character Forge</h1>
        {/* Placeholder: proves the rules engine runs in the browser. Issue #4 replaces it. */}
        <ul>
          {characters.map((character) => (
            <li key={character.id}>
              {character.name}: {deriveCharacter(character.choices, content).maxHp} HP
            </li>
          ))}
        </ul>
      </main>
      <Footer />
    </>
  )
}
