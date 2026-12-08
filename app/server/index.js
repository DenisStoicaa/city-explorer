import express from 'express'
import cors from 'cors'
import { pool } from './db.js'
import { jurnal } from './jurnal.js'
import statistici from './rute/statistici.js'
import raportJurnal from './rute/jurnal.js'
import auth from './rute/auth.js'
import { cereToken } from './autentificare.js'

const app = express()

// pentru fișă: terminalul serverului devine lista a tot ce cere pagina
app.use((req, res, next) => {
    console.log(req.method, req.originalUrl)
    next()
})

// ===== Exercițiul 4d: jurnalul se înregistrează ÎNAINTEA lui cors() =====
// cors() răspunde singur la cererile OPTIONS de verificare prealabilă, fără să mai
// apeleze next(), deci un middleware pus după el nu le mai vede niciodată
app.use(jurnal)
app.use(cors()) // permite paginii (portul 5173) să folosească răspunsul
app.use(express.json()) // citește corpul cererilor POST și PATCH

// aceleași conversii la toate rutele: id ca șir, vizitat ca valoare logică
const pentruInterfata = (d) => ({ ...d, id: String(d.id), vizitat: Boolean(d.vizitat) })

// ===== Exercițiul 1b: toate destinațiile =====
app.get('/api/destinatii', async (req, res) => {
    const [randuri] = await pool.query(
        'SELECT id, oras, tara, zile, vizitat FROM destinatii ORDER BY id',
    )
    res.json(randuri.map(pentruInterfata))
})

// ===== Exercițiul 5a: căutarea după numele exact al orașului =====
app.get('/api/destinatii/caut', async (req, res) => {
    const oras = req.query.oras ?? ''
    const [randuri] = await pool.query(
        'SELECT id, oras, tara, zile, vizitat FROM destinatii WHERE oras = ?',
        [oras],
    )
    res.json(randuri.map(pentruInterfata))
})

// ===== Exercițiul 2: adăugarea unei destinații =====
// Laboratorul 6, ex. 2b: scrierea cere token
app.post('/api/destinatii', cereToken, async (req, res) => {
    const { oras, tara, zile } = req.body

    // a) validarea se face din nou pe server: cea din formular poate fi ocolită
    const textValid = (v) => typeof v === 'string' && v.trim() !== ''
    if (!textValid(oras) || !textValid(tara)
        || !Number.isInteger(zile) || zile < 1 || zile > 30) {
        // return: fără el, execuția ar continua și ar încerca să răspundă a doua oară
        return res.status(400).json({ eroare: 'Date invalide.' })
    }

    // b) inserarea, cu patru semne de întrebare
    const [rezultat] = await pool.query(
        'INSERT INTO destinatii (oras, tara, zile, vizitat) VALUES (?, ?, ?, ?)',
        [oras.trim(), tara.trim(), zile, false],
    )

    // c) obiectul complet, cu id-ul generat de bază
    res.status(201).json({
        id: String(rezultat.insertId), oras: oras.trim(), tara: tara.trim(), zile, vizitat: false,
    })
})

// ===== Exercițiul 3a: marcarea ca vizitat =====
// Laboratorul 6, ex. 2b: scrierea cere token
app.patch('/api/destinatii/:id', cereToken, async (req, res) => {
    const id = Number(req.params.id)
    const { vizitat } = req.body

    if (typeof vizitat !== 'boolean') {
        return res.status(400).json({ eroare: 'Câmpul vizitat trebuie să fie true sau false.' })
    }

    const [rezultat] = await pool.query(
        'UPDATE destinatii SET vizitat = ? WHERE id = ?',
        [vizitat, id],
    )

    // 0 rânduri atinse: nu există destinația, deci 404, nu 200 cu răspuns gol
    if (rezultat.affectedRows === 0) {
        return res.status(404).json({ eroare: 'Destinația nu există.' })
    }

    const [randuri] = await pool.query(
        'SELECT id, oras, tara, zile, vizitat FROM destinatii WHERE id = ?',
        [id],
    )
    res.json(pentruInterfata(randuri[0]))
})

// ===== Laboratorul 6, exercițiul 2c: ștergerea, protejată ca celelalte scrieri =====
app.delete('/api/destinatii/:id', cereToken, async (req, res) => {
    const [rezultat] = await pool.query('DELETE FROM destinatii WHERE id = ?', [Number(req.params.id)])

    if (rezultat.affectedRows === 0) {
        return res.status(404).json({ eroare: 'Destinația nu există.' })
    }

    res.status(204).end()
})

// ===== Exercițiul 1c: ruta de ecou, pentru punctul 1 al fișei =====
app.all('/api/ecou/:id', (req, res) => {
    res.json({ params: req.params, query: req.query, body: req.body })
})

// ===== Exercițiul 3c: panoul de statistici =====
app.use('/api/statistici', statistici)

// ===== Laboratorul 6, exercițiul 1a: conturile, după express.json() =====
app.use('/api/auth', auth)

// ===== Exercițiul 4b: raportul jurnalului =====
app.use('/api/jurnal', raportJurnal)

const port = Number(process.env.PORT) || 3000
app.listen(port, () => {
    console.log(`API pornit pe http://localhost:${port}`)
})
