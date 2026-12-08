import { useEffect, useState } from 'react'
import { getNevizitate, totalZile } from './utils/destinatii.js'
import {
    getDestinatii, postDestinatie, patchVizitat, stergeDestinatie,
} from './api/destinatii.js'
import { citesteSesiune, scrieSesiune, stergeSesiune } from './sesiune.js'
import Rezumat from './components/Rezumat.jsx'
import FormularDestinatie from './components/FormularDestinatie.jsx'
import Cautare from './components/Cautare.jsx'
import PanouStatistici from './components/PanouStatistici.jsx'
import ListaDestinatii from './components/ListaDestinatii.jsx'
import PaginaAutentificare from './components/PaginaAutentificare.jsx'
import BaraCont from './components/BaraCont.jsx'
import './App.css'

// ===== Laboratorul 6, exercițiul 3f: refuzul serverului, ca un rând de text =====
function explica(error) {
    if (error.message.includes('401')) {
        return 'Serverul a refuzat operația: sesiunea nu este valabilă.'
    }

    return `Operația nu a reușit: ${error.message}`
}

export default function App() {
    // ===== Laboratorul 6, exercițiul 3c: sesiunea, citită din localStorage la pornire =====
    // forma cu funcție: citesteSesiune rulează o singură dată, la prima randare
    const [sesiune, setSesiune] = useState(citesteSesiune)
    // ===== Laboratorul 6, exercițiul 3f: stare separată pentru erorile de scriere =====
    // eroare oprește toată pagina; un 401 la o scriere trebuie doar să apară ca mesaj
    const [eroareOperatie, setEroareOperatie] = useState(null)
    // ===== Exercițiul 1b: cele trei stări ale cererii =====
    const [destinatii, setDestinatii] = useState([])
    const [incarcare, setIncarcare] = useState(true)
    const [eroare, setEroare] = useState(null)
    // ===== Exercițiul 2c: butonul dezactivat cât timp se trimite =====
    const [seTrimite, setSeTrimite] = useState(false)
    // ===== Exercițiul 3a: textul căutat =====
    const [cautare, setCautare] = useState('')

    useEffect(() => {
        async function incarca() {
            try {
                // serverul Express întoarce un tablou simplu, fără paginare
                setDestinatii(await getDestinatii())
            } catch (error) {
                setEroare(error.message)
            } finally {
                // în finally, ca indicatorul să se oprească și la eroare
                setIncarcare(false)
            }
        }

        incarca()
    }, [])

    // ===== Exercițiul 1c: marcarea trece întâi prin server =====
    async function handleToggle(id) {
        const destinatie = destinatii.find((d) => d.id === id)
        try {
            const salvata = await patchVizitat(id, !destinatie.vizitat, sesiune.token)
            setDestinatii((curent) => curent.map((d) => (d.id === id ? salvata : d)))
            setEroareOperatie(null)
        } catch (error) {
            setEroareOperatie(explica(error))
        }
    }

    // întoarce true dacă destinația a fost salvată, ca formularul să se golească
    async function handleAdd(destinatie) {
        setSeTrimite(true)
        try {
            // în stare intră obiectul întors de server, cu id-ul generat de el
            const salvata = await postDestinatie(destinatie, sesiune.token)
            setDestinatii((curent) => [...curent, salvata])
            setEroareOperatie(null)
            return true
        } catch (error) {
            setEroareOperatie(explica(error))
            return false
        } finally {
            setSeTrimite(false)
        }
    }

    // ===== Laboratorul 6, exercițiul 3d: cardul dispare abia după confirmarea serverului =====
    async function handleSterge(id) {
        try {
            await stergeDestinatie(id, sesiune.token)
            setDestinatii((curent) => curent.filter((d) => d.id !== id))
            setEroareOperatie(null)
        } catch (error) {
            setEroareOperatie(explica(error))
        }
    }

    // ===== Laboratorul 6, exercițiul 3c: intrarea, vizitatorul și ieșirea =====
    function schimbaSesiune(noua) {
        if (noua) {
            scrieSesiune(noua)
        } else {
            stergeSesiune()
        }
        setSesiune(noua)
        setEroareOperatie(null)
    }

    function handleIntrare(token, email) {
        schimbaSesiune({ rol: 'utilizator', email, token })
    }

    function handleVizitator() {
        schimbaSesiune({ rol: 'vizitator' })
    }

    function handleIesire() {
        schimbaSesiune(null)
    }

    // întoarcerea devreme stă după toate hook-urile (useState, useEffect)
    if (!sesiune) {
        return <PaginaAutentificare onIntrare={handleIntrare} onVizitator={handleVizitator} />
    }

    // ===== Laboratorul 6, exercițiul 3e: se calculează la fiecare randare =====
    const autentificat = sesiune.rol === 'utilizator'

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
                onSterge={handleSterge}
                autentificat={autentificat}
            />
        )
    }

    return (
        <main>
            <h1>City Explorer</h1>
            <BaraCont sesiune={sesiune} onIesire={handleIesire} />
            <Rezumat
                total={destinatii.length}
                nevizitate={nevizitate.length}
                zile={totalZile(nevizitate)}
            />
            {autentificat ? (
                <FormularDestinatie onAdd={handleAdd} seTrimite={seTrimite} />
            ) : (
                <p className="doar-citire">
                    Formularul de adăugare apare numai după intrarea în cont.
                </p>
            )}
            {eroareOperatie && <p className="stare eroare">{eroareOperatie}</p>}
            <Cautare valoare={cautare} onChange={setCautare} />
            <PanouStatistici />
            {continut}
        </main>
    )
}
