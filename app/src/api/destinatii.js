const API_URL = 'http://localhost:3001'

// ===== Exercițiul 1a: modulul de cereri =====

export const PE_PAGINA = 20

// ===== Exercițiul 5c: cererea paginată =====
// întoarce obiectul primit de la server ({ data, pages, items, ... }), nu doar lista
export async function getDestinatii(pagina) {
    const response = await fetch(`${API_URL}/destinatii?_page=${pagina}&_per_page=${PE_PAGINA}`)

    if (!response.ok) {
        throw new Error(`Serverul a răspuns cu ${response.status}`)
    }

    return response.json()
}

export async function postDestinatie(d) {
    const response = await fetch(`${API_URL}/destinatii`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(d),
    })

    if (!response.ok) {
        throw new Error(`Serverul a răspuns cu ${response.status}`)
    }

    // obiectul salvat, completat cu id-ul generat de server
    return response.json()
}

export async function patchVizitat(id, vizitat) {
    const response = await fetch(`${API_URL}/destinatii/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vizitat }),
    })

    if (!response.ok) {
        throw new Error(`Serverul a răspuns cu ${response.status}`)
    }

    return response.json()
}

// ștergerea de la lucrarea 3, mutată și ea pe server
export async function deleteDestinatie(id) {
    const response = await fetch(`${API_URL}/destinatii/${id}`, { method: 'DELETE' })

    if (!response.ok) {
        throw new Error(`Serverul a răspuns cu ${response.status}`)
    }
}
