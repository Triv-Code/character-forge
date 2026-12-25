import type { Character } from '@character-forge/rules'
import styles from './CharacterPicker.module.css'

type CharacterPickerProps = {
  characters: Character[]
  selectedId: string
  /** Called with the new character's id when the user picks one. */
  onSelect: (id: string) => void
}

export function CharacterPicker({ characters, selectedId, onSelect }: CharacterPickerProps) {
  return (
    <label className={styles.picker}>
      Character
      <select
        className={styles.select}
        value={selectedId}
        onChange={(event) => {
          onSelect(event.target.value)
        }}
      >
        {characters.map((char) => {
          return (
            <option key={char.id} value={char.id}>
              {char.name}
            </option>
          )
        })}
      </select>
    </label>
  )
}
