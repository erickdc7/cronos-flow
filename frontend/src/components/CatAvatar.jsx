import { getCatAvatarUri } from '../lib/catAvatar'

// Cara de gato en un círculo con el fondo verde oscuro de la marca
const CatAvatar = ({ seed, className = 'w-9 h-9' }) => {
    const src = getCatAvatarUri(seed)

    return (
        <span className={`${className} block rounded-[var(--radius-full)] overflow-hidden bg-[var(--color-emerald-950)] flex-shrink-0`}>
            {src && <img src={src} alt="" className="w-full h-full" draggable="false" />}
        </span>
    )
}

export default CatAvatar
