import styles from './App.module.css'
import { Footer } from './components/Footer'
import { Sheet } from './components/Sheet'
import { characters, content } from './data'

export function App() {
  return (
    <>
      <main className={styles.page}>
        <h1>Character Forge</h1>
        {/* All three at once for now; the switcher will show one at a time. */}
        {characters.map((character) => (
          <Sheet key={character.id} character={character} content={content} />
        ))}
      </main>
      <Footer />
    </>
  )
}
