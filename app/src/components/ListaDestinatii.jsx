import DestinatieCard from './DestinatieCard.jsx'

// mesajele pentru lista goală sunt în App.jsx (laboratorul 4, exercițiul 3c)
// Laboratorul 6 (anexa A.4): lista dă mai departe onSterge și autentificat
export default function ListaDestinatii({ destinatii, onToggle, onSterge, autentificat }) {
    return (
        <div className="lista">
            {destinatii.map((destinatie) => (
                <DestinatieCard
                    key={destinatie.id}
                    destinatie={destinatie}
                    onToggle={onToggle}
                    onSterge={onSterge}
                    autentificat={autentificat}
                />
            ))}
        </div>
    )
}
