// ===== Exercițiul 4b: raportul jurnalului =====
import { Router } from 'express'
import { pool } from '../db.js'

const router = Router()

router.get('/raport', async (req, res) => {
    const metoda = req.query.metoda ?? ''

    let sql = 'SELECT metoda, cale, COUNT(*) AS cereri, ROUND(AVG(durata_ms), 1) AS medie_ms FROM jurnal'
    const valori = []

    if (metoda !== '') {
        // varianta inițială, cu valoarea lipită în text (punctul 4 al fișei, „înainte”):
        // sql += ` WHERE metoda = '${metoda}'`
        // varianta corectată: valoarea pleacă separat, în locul semnului ?
        sql += ' WHERE metoda = ?'
        valori.push(metoda)
    }

    sql += ' GROUP BY metoda, cale ORDER BY cereri DESC LIMIT 10'

    const [randuri] = await pool.query(sql, valori)

    // COUNT și AVG sosesc ca șiruri, deci se convertesc înainte de a fi trimise
    res.json(randuri.map((r) => ({
        ...r,
        cereri: Number(r.cereri),
        medie_ms: Number(r.medie_ms),
    })))
})

export default router
