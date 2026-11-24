import { useEffect, useState } from 'react'
import { getStatistici } from '../api/statistici.js'

// ===== Laboratorul 5: cifrele se calculează pe server, în SQL (COUNT și SUM) =====
export default function PanouStatistici() {
  const [prag, setPrag] = useState('3')
  const [tara, setTara] = useState('')
  const [cifre, setCifre] = useState(null)
  const [eroare, setEroare] = useState(null)

  useEffect(() => {
    async function incarca() {
      try {
        setEroare(null)
        setCifre(await getStatistici(prag, tara.trim()))
      } catch (err) {
        setEroare(err.message)
      }
    }

    incarca()
  }, [prag, tara])

  return (
    <section className="panou">
      <h2>Statistici</h2>

      <label>
        Cel puțin{' '}
        <input
          type="number"
          min="1"
          value={prag}
          onChange={(event) => setPrag(event.target.value)}
        />{' '}
        zile
      </label>{' '}
      <label>
        în țara{' '}
        <input
          className="tara"
          type="text"
          placeholder="oricare"
          value={tara}
          onChange={(event) => setTara(event.target.value)}
        />
      </label>

      {eroare && <p className="stare eroare">Statistici indisponibile: {eroare}</p>}

      {!eroare && cifre === null && <p className="stare">Se încarcă statisticile...</p>}

      {!eroare && cifre !== null && cifre.destinatii === 0 && (
        <p className="gol">Nicio destinație cu cel puțin {prag} zile.</p>
      )}

      {!eroare && cifre !== null && cifre.destinatii > 0 && (
        <ul>
          <li>Destinații: {cifre.destinatii}</li>
          <li>Total zile: {cifre.zile}</li>
          <li>Media: {cifre.medie.toFixed(1)} zile</li>
        </ul>
      )}
    </section>
  )
}
