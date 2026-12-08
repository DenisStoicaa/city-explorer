// ===== Laboratorul 5, exercițiul 3b: interfața cere acum datele de la serverul Express =====
const API_URL = 'http://localhost:3000/api'

// ===== Exercițiul 1a: modulul de cereri =====

// ruta de pe server întoarce un tablou simplu, deci varianta fără paginare
export async function getDestinatii() {
    const response = await fetch(`${API_URL}/destinatii`)

    if (!response.ok) {
        throw new Error(`Serverul a răspuns cu ${response.status}`)
    }

    return response.json()
}

// Laboratorul 6, ex. 3d: scrierile trimit tokenul în antetul Authorization
export async function postDestinatie(d, token) {
    const response = await fetch(`${API_URL}/destinatii`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(d),
    })

    if (!response.ok) {
        throw new Error(`Serverul a răspuns cu ${response.status}`)
    }

    // obiectul salvat, completat cu id-ul generat de server
    return response.json()
}

export async function patchVizitat(id, vizitat, token) {
    const response = await fetch(`${API_URL}/destinatii/${id}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ vizitat }),
    })

    if (!response.ok) {
        throw new Error(`Serverul a răspuns cu ${response.status}`)
    }

    return response.json()
}

// Laboratorul 6, ex. 3d: ștergerea, cu token; 204 nu are corp, deci nu întoarce nimic
export async function stergeDestinatie(id, token) {
    const response = await fetch(`${API_URL}/destinatii/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
    })

    if (!response.ok) {
        throw new Error(`Serverul a răspuns cu ${response.status}`)
    }
}
