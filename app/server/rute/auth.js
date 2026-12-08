// ===== Laboratorul 6, exercițiul 1: conturile și tokenul =====
import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { pool } from '../db.js'

const router = Router()

// același mesaj pentru email inexistent și pentru parolă greșită,
// altfel răspunsul ar spune cine are cont
const ESEC_AUTENTIFICARE = 'Email sau parolă greșite.'

// ===== Exercițiul 1b: înregistrarea =====
router.post('/inregistrare', async (req, res) => {
    const { email, parola } = req.body ?? {}

    if (typeof email !== 'string' || !email.includes('@')) {
        return res.status(400).json({ eroare: 'Emailul lipsește sau nu conține @.' })
    }
    if (typeof parola !== 'string' || parola.length < 8) {
        return res.status(400).json({ eroare: 'Parola trebuie să aibă cel puțin 8 caractere.' })
    }

    // în bază ajunge doar hash-ul; saltul este ales de bcrypt și scris în rezultat
    const hash = await bcrypt.hash(parola, 10)

    try {
        const [rezultat] = await pool.query(
            'INSERT INTO utilizatori (email, parola_hash) VALUES (?, ?)',
            [email, hash],
        )
        res.status(201).json({ id: String(rezultat.insertId), email })
    } catch (error) {
        // constrângerea UNIQUE pe email: al doilea cont cu aceeași adresă
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ eroare: 'Există deja un cont cu acest email.' })
        }
        throw error // orice altceva devine 500
    }
})

// ===== Exercițiul 1c: autentificarea =====
router.post('/autentificare', async (req, res) => {
    const { email, parola } = req.body ?? {}

    if (typeof email !== 'string' || typeof parola !== 'string') {
        return res.status(401).json({ eroare: ESEC_AUTENTIFICARE })
    }

    const [randuri] = await pool.query(
        'SELECT id, email, parola_hash FROM utilizatori WHERE email = ?',
        [email],
    )
    const utilizator = randuri[0]

    // un singur if pentru ambele eșecuri: același cod, același mesaj
    const corecta = utilizator ? await bcrypt.compare(parola, utilizator.parola_hash) : false
    if (!corecta) {
        return res.status(401).json({ eroare: ESEC_AUTENTIFICARE })
    }

    const token = jwt.sign(
        { sub: String(utilizator.id), email: utilizator.email },
        process.env.JWT_SECRET,
        { expiresIn: '2h' },
    )

    res.json({ token, email: utilizator.email })
})

export default router
