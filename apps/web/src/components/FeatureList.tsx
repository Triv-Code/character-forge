import type { SheetFeature } from '@character-forge/rules'
import styles from './FeatureList.module.css'

type FeatureListProps = {
  title: string
  features: SheetFeature[]
}

export function FeatureList({ title, features }: FeatureListProps) {
  return (
    <section className={styles.box}>
      <h3>{title}</h3>
      <dl className={styles.list}>
        {features.map((item) => {
          return (
            <div key={item.name}>
              <dt className={styles.name}>{item.name}</dt>
              <dd className={styles.description}>{item.description}</dd>
            </div>
          )
        })}
      </dl>
    </section>
  )
}
