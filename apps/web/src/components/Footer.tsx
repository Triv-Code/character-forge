import styles from './Footer.module.css'

/** The attribution that SRD 5.2's CC-BY 4.0 license requires. Same wording as the README. */
export function Footer() {
  return (
    <footer className={styles.footer}>
      <p>
        This work includes material from the System Reference Document 5.2 (“SRD 5.2”) by Wizards of
        the Coast LLC, available at{' '}
        <a href="https://www.dndbeyond.com/srd">https://www.dndbeyond.com/srd</a>. The SRD 5.2 is
        licensed under the Creative Commons Attribution 4.0 International License, available at{' '}
        <a href="https://creativecommons.org/licenses/by/4.0/legalcode">
          https://creativecommons.org/licenses/by/4.0/legalcode
        </a>
        .
      </p>
    </footer>
  )
}
