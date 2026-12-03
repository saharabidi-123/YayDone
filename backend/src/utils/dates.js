import { env } from '../config/env.js';

/**
 * Date du jour au format "AAAA-MM-JJ" dans le fuseau horaire de l'application.
 * (Le conteneur Docker est en UTC : sans cela, "aujourd'hui" changerait à 1 h du matin en Tunisie.)
 */
export function today() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: env.timezone }).format(new Date());
}
