import type { CharacterSheet } from '@character-forge/rules'

import { formatModifier } from '../format'
import styles from './CoreStats.module.css'

type CoreStatsProps = {
  /** Only the fields this section shows, so tests don't need a whole sheet. */
  sheet: Pick<
    CharacterSheet,
    'maxHp' | 'speed' | 'darkvision' | 'proficiencyBonus' | 'passivePerception'
  >
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className={styles.box}>
      <dt className={styles.label}>{label}</dt>
      <dd className={styles.number}>{value}</dd>
    </div>
  )
}

export function CoreStats({ sheet }: CoreStatsProps) {
  return (
    <section>
      <h3>Core stats</h3>
      <dl className={styles.stats}>
        <Stat label="Hit points" value={sheet.maxHp} />
        <Stat label="Passive Perception" value={sheet.passivePerception} />
        <Stat label="Proficiency bonus" value={formatModifier(sheet.proficiencyBonus)} />
        <Stat label="Speed" value={`${sheet.speed} ft`} />
        {sheet.darkvision > 0 && <Stat label="Darkvision" value={`${sheet.darkvision} ft`} />}
      </dl>
    </section>
  )
}
