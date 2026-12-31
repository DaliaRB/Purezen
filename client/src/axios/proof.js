/*
 * Le petit calcul demandé par l’API avant une inscription, une connexion, un e-mail ou une commande.
 * La personne ne voit rien, cela prend moins d’une seconde. Un robot qui essaie mille fois le paie mille fois.
 *
 * In English. Solves the API’s proof of work in the browser before a sensitive request.
 */
const PROTECTED = ["/auth/register", "/auth/login", "/auth/resend-verification", "/orders"];
const GROUP = 500; //on teste 500 réponses à la fois, puis la page peut respirer

export const needsProof = (config) => config.method?.toLowerCase() === "post" && PROTECTED.includes(config.url);

const startsWithZeros = (hash, bits) => new DataView(hash).getUint32(0) >>> (32 - bits) === 0;

// Cherche le nombre qui donne une empreinte commençant par assez de zéros. Renvoie « calcul:réponse ».
export const solveProof = async ({challenge, bits}) => {
    const encoder = new TextEncoder();
    for (let start = 0; ; start += GROUP) {
        const hashes = await Promise.all(Array.from({length: GROUP}, (_, i) =>
            crypto.subtle.digest("SHA-256", encoder.encode(`${challenge}:${start + i}`))));
        const found = hashes.findIndex((hash) => startsWithZeros(hash, bits));
        if (found >= 0) return `${challenge}:${start + found}`;
    }
};
