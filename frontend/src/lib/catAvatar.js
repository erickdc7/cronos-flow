// Fotos de perfil: caras de gato generadas en el navegador con DiceBear (estilo
// "Cats", licencia CC0). No se llama a ningún servidor externo: la misma semilla
// produce siempre el mismo gato.
// Entrada "lite" (sin validadores de esquema, la mitad de peso): es segura aquí porque
// el estilo viene del paquete y las opciones las fija esta app; la semilla guardada
// en el perfil se valida contra las 7 permitidas antes de usarse.
import { Style, Avatar } from '@dicebear/core/lite'
import catsDefinition from '@dicebear/styles/cats.json'

const style = new Style(catsDefinition)

// Solo la cara: sin escena, cuerpo, cola, juguete ni collar, y acercada para llenar el círculo
const FACE_OPTIONS = {
    sceneProbability: 0,
    bodyProbability: 0,
    tailProbability: 0,
    toyProbability: 0,
    collarProbability: 0,
    scale: 1.3,
    translateY: 13,
}

const CAT_OPTION_COUNT = 7

// Las 7 opciones de cada usuario salen de su id: la primera es la que recibe por defecto
export const getCatSeeds = (userId) => {
    if (!userId) return []
    return Array.from({ length: CAT_OPTION_COUNT }, (_, index) =>
        index === 0 ? userId : `${userId}-${index}`
    )
}

// Gato elegido por el usuario, o el suyo por defecto si no eligió (o si el valor guardado no es válido)
export const getUserCatSeed = (user) => {
    if (!user?.id) return null
    const saved = user.user_metadata?.avatar_seed
    return getCatSeeds(user.id).includes(saved) ? saved : user.id
}

const cache = new Map()

export const getCatAvatarUri = (seed) => {
    if (!seed) return null
    if (!cache.has(seed)) {
        cache.set(seed, new Avatar(style, { seed, ...FACE_OPTIONS }).toDataUri())
    }
    return cache.get(seed)
}
