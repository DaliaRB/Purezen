/*
 * Les informations qui changent entre mon Mac et la version en ligne.
 * Elles sont données à la construction du site, voir deploy/docker-compose.yml. Vides en local.
 *
 * In English. Build-time settings for the online demo. Contact, publisher and host shown in the legal pages.
 */
export const IS_DEMO = import.meta.env.VITE_DEMO === "true";
export const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL || "contact@purezen.test";
export const PUBLISHER = import.meta.env.VITE_PUBLISHER || "Dalia Riadhui Bacari";
export const HOST_INFO = import.meta.env.VITE_HOST_INFO || "";
