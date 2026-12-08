// ===== Laboratorul 6, exercițiul 2a: middleware-ul care cere tokenul =====
import jwt from 'jsonwebtoken'

export function cereToken(req, res, next) {
    const antet = req.headers.authorization ?? ''

    if (!antet.startsWith('Bearer ')) {
        return res.status(401).json({ eroare: 'Lipsește tokenul.' })
    }

    try {
        // verify aruncă la semnătură greșită, token stricat sau expirat
        req.utilizator = jwt.verify(antet.slice(7), process.env.JWT_SECRET)
    } catch {
        return res.status(401).json({ eroare: 'Token invalid sau expirat.' })
    }

    next()
}
