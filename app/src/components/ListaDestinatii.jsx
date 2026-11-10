import DestinatieCard from './DestinatieCard.jsx'

// mesajele pentru lista goală sunt în App.jsx (exercițiul 3c)
export default function ListaDestinatii({ destinatii, onToggle, onDelete }) {
    return (
        <div className="lista">
            {destinatii.map((destinatie) => (
                <DestinatieCard
                    key={destinatie.id}
                    destinatie={destinatie}
                    onToggle={onToggle}
                    onDelete={onDelete}
                />
            ))}
        </div>
    )
}
