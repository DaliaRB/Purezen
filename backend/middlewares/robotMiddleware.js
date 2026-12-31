/*
 * La protection contre les robots, même ceux qui savent lire une page et remplir un formulaire.
 * La preuve. Avant un geste sensible, l’appareil résout un petit calcul. Une personne ne le voit pas,
 * mais un robot qui essaie mille fois le paie mille fois. Aucun cookie et aucune société extérieure.
 * Le piège. Un champ invisible que seul un robot remplit.
 * La porte. Une adresse IP qui cherche des fichiers secrets est bloquée une heure.
 *
 * In English. Bot defence without a third-party captcha. Proof of work, honeypot field and temporary bans.
 */
import {createHash, createHmac, randomBytes, timingSafeEqual} from "node:crypto";
import {ipKeyGenerator, rateLimit} from "express-rate-limit";
import {logEvent} from "../services/auditService.js";

const SECRET = randomBytes(32); //nouveau à chaque démarrage de l'API
const BITS = process.env.NODE_ENV === "test" ? 4 : 14; //la difficulté du calcul, plus petite pour les tests
const PROOF_LIFETIME = 2 * 60 * 1000; //une preuve est valable 2 minutes
const WINDOW = 10 * 60 * 1000;
const BAN_TIME = 60 * 60 * 1000;
const MAX_FAULTS = 5;

const usedProofs = new Map(); //preuves déjà utilisées
const proofRequests = new Map(); //nombre de calculs demandés par adresse IP
const faults = new Map(); //fautes par adresse IP

//toutes les minutes, on oublie ce qui est trop vieux. La mémoire ne grossit pas
setInterval(() => {
    const now = Date.now();
    for (const map of [usedProofs, proofRequests, faults]) {
        for (const [key, value] of map) if (value.end < now) map.delete(key);
    }
}, 60 * 1000).unref();

//en IPv6, une personne possède des milliards d'adresses. On compte donc tout son réseau comme une seule adresse
const keyOf = (req) => ipKeyGenerator(req.ip || "inconnue");

const sign = (text) => createHmac("sha256", SECRET).update(text).digest("base64url");
const isSame = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

// ===========LA PORTE=============

const addFault = (req, reason) => {
    const key = keyOf(req);
    const count = (faults.get(key)?.count || 0) + 1;
    faults.set(key, {count, end: Date.now() + BAN_TIME});
    if (count === MAX_FAULTS) logEvent("BOT_BLOCKED", {ip: req.ip, details: {reason}});
};

//pour les tests. Oublie toutes les fautes
export const forgetFaults = () => faults.clear();

//ce que cherchent les robots qui veulent voler un site. Rien de tout cela n'existe ici
const SECRET_FILES = /\/(\.(env|git|svn|aws|ssh|htaccess)|wp-(login|admin|content|includes)|xmlrpc|phpmyadmin|cgi-bin|vendor\/phpunit|actuator|server-status)|\.(php\d?|aspx?|jsp|sql|bak|old|log|ini)$/i;

export const blockScanners = (req, res, next) => {
    const found = faults.get(keyOf(req));
    if (found && found.count >= MAX_FAULTS && found.end > Date.now()) {
        return res.status(429).set("Retry-After", "3600").json({error: "Trop de demandes. Réessayez plus tard."});
    }
    if (SECRET_FILES.test(req.path)) {
        addFault(req, "cherche des fichiers secrets");
        return res.status(404).json({error: "Adresse inconnue."});
    }
    next();
};

// 300 demandes par minute et par adresse IP. Une personne n'y arrive jamais, un robot qui copie tout le catalogue oui
export const generalLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 300,
    message: {error: "Trop de demandes. Réessayez dans une minute."},
});

// ===========LA PREUVE=============

// GET /auth/proof. Donne un calcul à résoudre, signé par l'API. Plus une adresse insiste, plus il est long.
export const giveProof = (req, res) => {
    const now = Date.now();
    const key = keyOf(req);
    let asked = proofRequests.get(key);
    if (!asked || asked.end < now) {
        asked = {count: 0, end: now + WINDOW};
        proofRequests.set(key, asked);
    }
    asked.count += 1;
    const bits = BITS + Math.min(5, Math.floor(asked.count / 8));
    const text = `${bits}.${now + PROOF_LIFETIME}.${randomBytes(12).toString("base64url")}`;
    return res.set("Cache-Control", "no-store").json({challenge: `${text}.${sign(text)}`, bits});
};

const startsWithZeros = (hash, bits) => hash.readUInt32BE(0) >>> (32 - bits) === 0;

// Vérifie l'en-tête X-Proof, « calcul:réponse ». Une preuve ne sert qu'une fois.
export const requireProof = (req, res, next) => {
    const [challenge = "", answer = ""] = String(req.headers["x-proof"] || "").slice(0, 200).split(":");
    const [bits, end, salt, signature = ""] = challenge.split(".");
    const isValid = isSame(signature, sign(`${bits}.${end}.${salt}`))
        && Number(end) > Date.now()
        && /^\d{1,9}$/.test(answer)
        && startsWithZeros(createHash("sha256").update(`${challenge}:${answer}`).digest(), Number(bits));
    if (!isValid || usedProofs.has(salt)) {
        return res.status(403).json({error: "La vérification a expiré. Réessayez."});
    }
    usedProofs.set(salt, {end: Number(end)});
    next();
};

// ===========LE PIÈGE=============

// Le champ « website » est invisible sur la page. S'il est rempli, c'est un robot.
export const checkTrap = (req, res, next) => {
    if (req.body?.website) {
        addFault(req, "a rempli le champ invisible");
        return res.status(400).json({error: "Demande refusée."});
    }
    next();
};
