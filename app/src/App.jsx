import { useEffect, useState } from 'react'
import { getNevizitate, totalZile } from './utils/destinatii.js'
import {
    getDestinatii, postDestinatie, patchVizitat, deleteDestinatie,
} from './api/destinatii.js'
import Rezumat from './components/Rezumat.jsx'
import FormularDestinatie from './components/FormularDestinatie.jsx'
import Cautare from './components/Cautare.jsx'
import ListaDestinatii from './components/ListaDestinatii.jsx'
import './App.css'

export default function App() {
    // ===== Exercițiul 1b: cele trei stări ale cererii =====
    const [destinatii, setDestinatii] = useState([])
    const [incarcare, setIncarcare] = useState(true)
    const [eroare, setEroare] = useState(null)
    // ===== Exercițiul 2c: butonul dezactivat cât timp se trimite =====
    const [seTrimite, setSeTrimite] = useState(false)
    // ===== Exercițiul 3a: textul căutat =====
    const [cautare, setCautare] = useState('')
    // ===== Exercițiul 5c: paginarea =====
    const [pagina, setPagina] = useState(1)
    const [totalPagini, setTotalPagini] = useState(1)

    useEffect(() => {
        async function incarca() {
            try {
                const raspuns = await getDestinatii(pagina)
                setDestinatii(raspuns.data)
                setTotalPagini(raspuns.pages)
            } catch (error) {
                setEroare(error.message)
            } finally {
                // în finally, ca indicatorul să se oprească și la eroare
                setIncarcare(false)
            }
        }

        incarca()
        // pagina este folosită în efect, deci o schimbare de pagină aduce o cerere nouă
    }, [pagina])

    // ===== Exercițiul 1c: marcarea trece întâi prin server =====
    async function handleToggle(id) {
        const destinatie = destinatii.find((d) => d.id === id)
        try {
            const salvata = await patchVizitat(id, !destinatie.vizitat)
            setDestinatii((curent) => curent.map((d) => (d.id === id ? salvata : d)))
        } catch (error) {
            setEroare(error.message)
        }
    }

    // întoarce true dacă destinația a fost salvată, ca formularul să se golească
    async function handleAdd(destinatie) {
        setSeTrimite(true)
        try {
            // în stare intră obiectul întors de server, cu id-ul generat de el
            const salvata = await postDestinatie(destinatie)
            setDestinatii((curent) => [...curent, salvata])
            return true
        } catch (error) {
            setEroare(error.message)
            return false
        } finally {
            setSeTrimite(false)
        }
    }

    async function handleDelete(id) {
        try {
            await deleteDestinatie(id)
            setDestinatii((curent) => curent.filter((d) => d.id !== id))
        } catch (error) {
            setEroare(error.message)
        }
    }

    if (incarcare) {
        return (
            <main>
                <h1>City Explorer</h1>
                <p className="stare">Se încarcă destinațiile...</p>
            </main>
        )
    }

    if (eroare) {
        return (
            <main>
                <h1>City Explorer</h1>
                <p className="stare eroare">A apărut o eroare: {eroare}</p>
            </main>
        )
    }

    // rezumatul descrie toată aplicația, deci se calculează din starea completă
    const nevizitate = getNevizitate(destinatii)

    // ===== Exercițiul 3b: se filtrează doar lista afișată =====
    const text = cautare.trim().toLowerCase()
    const afisate = destinatii.filter(
        (d) => d.oras.toLowerCase().includes(text) || d.tara.toLowerCase().includes(text),
    )

    // ===== Exercițiul 3c: două motive diferite pentru o listă goală =====
    let continut
    if (destinatii.length === 0) {
        continut = (
            <p className="gol">
                Nu ai încă nicio destinație. Adaug-o pe prima din formularul de mai sus.
            </p>
        )
    } else if (afisate.length === 0) {
        continut = <p className="gol">Niciun rezultat pentru «{cautare.trim()}».</p>
    } else {
        continut = (
            <ListaDestinatii
                destinatii={afisate}
                onToggle={handleToggle}
                onDelete={handleDelete}
            />
        )
    }

    return (
        <main>
            <h1>City Explorer</h1>
            <Rezumat
                total={destinatii.length}
                nevizitate={nevizitate.length}
                zile={totalZile(nevizitate)}
            />
            <FormularDestinatie onAdd={handleAdd} seTrimite={seTrimite} />
            <Cautare valoare={cautare} onChange={setCautare} />
            {continut}
            <div className="paginare">
                <button
                    type="button"
                    onClick={() => setPagina((p) => p - 1)}
                    disabled={pagina <= 1}
                >
                    Înapoi
                </button>
                <span>pagina {pagina} din {totalPagini}</span>
                <button
                    type="button"
                    onClick={() => setPagina((p) => p + 1)}
                    disabled={pagina >= totalPagini}
                >
                    Înainte
                </button>
            </div>
        </main>
    )
}
