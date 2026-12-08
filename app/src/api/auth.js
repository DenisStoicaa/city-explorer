// ===== Laboratorul 6, exercițiul 3a: modulul de API pentru conturi =====
const API_URL = 'http://localhost:3000/api/auth'

async function trimite(cale, email, parola) {
    const response = await fetch(`${API_URL}/${cale}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, parola }),
    })

    // corpul se citește înainte de verificarea lui ok: mesajul de eroare e chiar în el
    const corp = await response.json()

    if (!response.ok) {
        throw new Error(corp.eroare ?? `Serverul a răspuns cu ${response.status}`)
    }

    return corp
}

export function inregistrare(email, parola) {
    return trimite('inregistrare', email, parola)
}

export function autentificare(email, parola) {
    return trimite('autentificare', email, parola)
}
