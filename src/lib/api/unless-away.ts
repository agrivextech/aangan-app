const GATEWAY = [502, 503, 504];
/** Down for work, or this app's own server found no way through. */
const AWAY_CODES = ['MAINTENANCE', 'NETWORK_ERROR'];

/**
 * To whoever is selling, maintenance is a lost connection: the order is saved
 * here and sent later. So is a gateway that answers in place of the API. What
 * the API itself reports about a bank or another service stays an error.
 */
export async function unlessAway(answer: Promise<Response>): Promise<Response> {
  const response = await answer;
  if (!GATEWAY.includes(response.status)) return response;
  const body = (await response
    .clone()
    .json()
    .catch(() => null)) as { code?: string } | null;
  if (!body?.code || AWAY_CODES.includes(body.code)) throw new TypeError('Aangan is away');
  return response;
}
