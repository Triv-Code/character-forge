import styles from './App.module.css'
import { CharacterPicker } from './components/CharacterPicker'
import { Footer } from './components/Footer'
import { Sheet } from './components/Sheet'
import { characters, content } from './data'
import { useState } from 'react'

export function App() {
  const [selectedId, setSelectedId] = useState(characters[0]?.id ?? '')
  const selectedChar = characters.find(({ id }) => id === selectedId)
  return (
    <>
      <main className={styles.page}>
        <h1>Character Forge</h1>
        <CharacterPicker
          characters={characters}
          selectedId={selectedId}
          onSelect={(id) => {
            setSelectedId(id)
          }}
        />
        {selectedChar && <Sheet character={selectedChar} content={content} />}
      </main>
      <Footer />
    </>
  )
}
