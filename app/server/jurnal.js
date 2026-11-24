// ===== Exercițiul 4a: middleware-ul care scrie fiecare cerere în tabela jurnal =====
import { pool } from './db.js'

export function jurnal(req, res, next) {
    const inceput = process.hrtime.bigint()
    // calea se reține aici: în interiorul unui router, req.path devine relativă
    const cale = req.originalUrl
    const metoda = req.method

    // codul de stare și durata se cunosc abia după ce răspunsul a plecat
    res.on('finish', async () => {
        const durata = Number(process.hrtime.bigint() - inceput) / 1e6
        try {
            await pool.query(
                'INSERT INTO jurnal (metoda, cale, status, durata_ms) VALUES (?, ?, ?, ?)',
                [metoda, cale, res.statusCode, Math.round(durata)],
            )
        } catch (error) {
            // răspunsul a plecat deja, deci eroarea nu mai poate ajunge la client
            console.error('Jurnal: rândul nu a fost scris:', error.message)
        }
    })

    next()
}
