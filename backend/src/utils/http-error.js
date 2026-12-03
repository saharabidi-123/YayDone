// Erreur "métier" portant un code HTTP. Les services la lancent
// (ex. throw new HttpError(404, 'Tâche introuvable')) et le middleware
// d'erreurs la transforme en réponse JSON.
export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}
