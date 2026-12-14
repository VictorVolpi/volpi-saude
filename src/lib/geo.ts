/**
 * Integrações reais com OpenStreetMap: Nominatim (geocodificação) e Overpass (unidades de saúde).
 * Dados © Contribuidores do OpenStreetMap (ODbL).
 */

/* ------------------------------- Tipos ----------------------------------- */

interface NominatimResult {
  lat: string;
  lon: string;
  display_name: string;
}

interface OverpassElement {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

interface OverpassResponse {
  elements?: OverpassElement[];
  remark?: string;
}

export interface HealthUnit {
  id: string;
  name: string;
  address: string;
  /** false quando o OSM não traz rua/número (address é só um texto de aviso). */
  addressKnown: boolean;
  neighborhood: string;
  distanceKm: number;
  lat: number;
  lon: number;
  /** Rótulo do tipo de unidade, derivado das tags do OSM. */
  kind: string;
  /** true somente quando o OSM indica operador público ou o nome é de unidade do SUS. */
  likelyPublic: boolean;
}

export interface GeocodeResult {
  lat: number;
  lon: number;
  label: string;
}

export class GeoError extends Error {
  constructor(
    public readonly code: 'not-found' | 'http' | 'rate-limit' | 'timeout' | 'network',
    message: string
  ) {
    super(message);
    this.name = 'GeoError';
  }
}

/* ------------------------------ Utilidades -------------------------------- */

/** Fórmula de Haversine: distância em km, com 1 casa decimal. */
export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const toRad = (deg: number) => deg * (Math.PI / 180);
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

/**
 * fetch + JSON com checagem de status e timeout.
 * `signal` cancela a requisição (nova busca substituindo a anterior).
 */
async function fetchJson<T>(
  url: string,
  init: RequestInit,
  signal: AbortSignal,
  timeoutMs: number
): Promise<T> {
  const controller = new AbortController();
  const forwardAbort = () => controller.abort();
  signal.addEventListener('abort', forwardAbort);

  let timedOut = false;
  const timer = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    if (res.status === 429) throw new GeoError('rate-limit', 'Muitas requisições ao serviço de mapas.');
    if (!res.ok) throw new GeoError('http', `Serviço de mapas respondeu com status ${res.status}.`);
    return (await res.json()) as T;
  } catch (err) {
    if (err instanceof GeoError) throw err;
    if (signal.aborted) throw err; // cancelado de propósito: quem chamou ignora
    if (timedOut) throw new GeoError('timeout', 'O serviço de mapas demorou demais para responder.');
    throw new GeoError('network', 'Falha de conexão com o serviço de mapas.');
  } finally {
    window.clearTimeout(timer);
    signal.removeEventListener('abort', forwardAbort);
  }
}

/* ------------------------------- Nominatim -------------------------------- */

/** Converte nome de rua/localidade em coordenadas (Nominatim / OpenStreetMap). */
export async function geocodeStreet(query: string, signal: AbortSignal): Promise<GeocodeResult> {
  const data = await fetchJson<NominatimResult[]>(
    `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query + ', Brasil')}&limit=1`,
    { headers: { 'User-Agent': 'VolpiSaudeApp/1.0' } },
    signal,
    15000
  );

  if (!Array.isArray(data) || data.length === 0) {
    throw new GeoError('not-found', `Não encontramos a rua "${query}".`);
  }

  const lat = parseFloat(data[0].lat);
  const lon = parseFloat(data[0].lon);
  if (Number.isNaN(lat) || Number.isNaN(lon)) {
    throw new GeoError('not-found', `Não encontramos a rua "${query}".`);
  }

  return { lat, lon, label: data[0].display_name.split(',')[0] || query };
}

/* -------------------------------- Overpass -------------------------------- */

/** Espelhos públicos da Overpass, tentados em ordem. O último que respondeu passa a ser o primeiro. */
const OVERPASS_MIRRORS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];
let preferredMirror = 0;

/** Timeout do servidor (s) e da requisição no navegador (ms) por espelho. */
const OVERPASS_SERVER_TIMEOUT_S = 10;
const OVERPASS_CLIENT_TIMEOUT_MS = 14000;

// A Overpass só filtra por tags diretas (rápido); o filtro por nome é feito aqui, no cliente.
const NAME_REGEX_CLIENT =
  /\b(UBS|UBSF|UBSs)\b|posto de sa[uú]de|centro de sa[uú]de|unidade b[aá]sica|unidade de sa[uú]de|sa[uú]de da fam[ií]lia|policl[ií]nica/i;

/** Só tags exatas (sem regex): clínicas, hospitais e centros de saúde. O recorte "público" é feito no cliente. */
function buildOverpassQuery(lat: number, lon: number, radiusMeters: number): string {
  const around = `(around:${radiusMeters},${lat},${lon})`;
  return `[out:json][timeout:${OVERPASS_SERVER_TIMEOUT_S}];
(
  nwr["healthcare"="centre"]${around};
  nwr["amenity"="clinic"]${around};
  nwr["amenity"="hospital"]${around};
);
out center tags;`;
}

/** Mantém centros de saúde e o que for claramente público (operador ou nome de unidade do SUS). */
function isPublicCandidate(unit: HealthUnit, tags: Record<string, string> | undefined): boolean {
  return tags?.healthcare === 'centre' || unit.likelyPublic;
}

/**
 * Consulta a Overpass percorrendo os espelhos. Timeout, 429, 5xx, falha de rede ou "remark" de
 * timeout do servidor passam para o próximo espelho; só falha para o usuário se todos falharem.
 */
async function queryOverpass(query: string, signal: AbortSignal): Promise<OverpassElement[]> {
  let lastError: GeoError | null = null;

  for (let i = 0; i < OVERPASS_MIRRORS.length; i++) {
    const index = (preferredMirror + i) % OVERPASS_MIRRORS.length;
    try {
      const data = await fetchJson<OverpassResponse>(
        OVERPASS_MIRRORS[index],
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: `data=${encodeURIComponent(query)}`,
        },
        signal,
        OVERPASS_CLIENT_TIMEOUT_MS
      );
      const elements = data.elements ?? [];
      // A Overpass pode responder 200 com resultado vazio e um "remark" de erro de execução
      if (elements.length === 0 && data.remark && /timed out|out of memory|error/i.test(data.remark)) {
        throw new GeoError('timeout', 'O servidor de mapas não concluiu a consulta a tempo.');
      }
      preferredMirror = index;
      return elements;
    } catch (err) {
      if (signal.aborted || !(err instanceof GeoError)) throw err;
      lastError = err;
    }
  }

  throw lastError ?? new GeoError('network', 'Falha de conexão com o serviço de mapas.');
}

function describeKind(tags: Record<string, string>, name: string): string {
  if (/\bUBS/i.test(name) || /unidade b[aá]sica/i.test(name)) return 'UBS';
  if (/posto de sa[uú]de/i.test(name)) return 'Posto de Saúde';
  if (/centro de sa[uú]de/i.test(name) || tags.healthcare === 'centre') return 'Centro de Saúde';
  if (tags.amenity === 'hospital') return 'Hospital';
  return 'Clínica / Unidade de saúde';
}

function toHealthUnit(
  el: OverpassElement,
  index: number,
  userLat: number,
  userLon: number
): HealthUnit | null {
  const lat = el.lat ?? el.center?.lat;
  const lon = el.lon ?? el.center?.lon;
  if (lat === undefined || lon === undefined) return null;

  const tags = el.tags ?? {};
  const name = tags.name || tags.official_name || `Unidade de saúde sem nome cadastrado (${index + 1})`;
  const operatorType = tags['operator:type'];
  const addressKnown = Boolean(tags['addr:street']);
  const street = addressKnown
    ? `${tags['addr:street']}, ${tags['addr:housenumber'] || 's/n'}`
    : 'Endereço não informado no mapa';

  return {
    id: `${el.type}-${el.id}`,
    name,
    address: street,
    addressKnown,
    neighborhood: tags['addr:suburb'] || tags['addr:neighbourhood'] || tags['addr:city'] || 'Região local',
    distanceKm: calculateDistance(userLat, userLon, lat, lon),
    lat,
    lon,
    kind: describeKind(tags, name),
    likelyPublic:
      operatorType === 'public' || operatorType === 'government' || NAME_REGEX_CLIENT.test(name),
  };
}

/** Texto para copiar/compartilhar. Sem endereço no mapa, inclui as coordenadas. */
export function formatUnitForCopy(unit: HealthUnit): string {
  const where = unit.addressKnown
    ? `${unit.address}, ${unit.neighborhood}`
    : `${unit.neighborhood} (${unit.lat.toFixed(5)}, ${unit.lon.toFixed(5)})`;
  return `${unit.name} — ${where}`;
}

/* ---------------------------------- Cache --------------------------------- */

const CACHE_TTL_MS = 10 * 60 * 1000;
const CACHE_MAX_ENTRIES = 30;
const unitsCache = new Map<string, { at: number; units: HealthUnit[] }>();

/** Chave por coordenada arredondada (~110 m): repetir a busca ou "Tentar novamente" é instantâneo. */
const cacheKey = (lat: number, lon: number) => `${lat.toFixed(3)},${lon.toFixed(3)}`;

/**
 * Busca unidades de saúde próximas (Overpass). Tenta 5 km e, se nada vier, amplia para 15 km.
 * Retorna as `limit` mais próximas, ordenadas por distância real. Resultados ficam em cache por 10 min.
 */
export async function findHealthUnits(
  userLat: number,
  userLon: number,
  signal: AbortSignal,
  limit = 5
): Promise<HealthUnit[]> {
  const key = cacheKey(userLat, userLon);
  const cached = unitsCache.get(key);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) {
    // Distâncias recalculadas a partir da posição exata pedida agora
    return cached.units
      .map((u) => ({ ...u, distanceKm: calculateDistance(userLat, userLon, u.lat, u.lon) }))
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, limit);
  }

  let units: HealthUnit[] = [];

  for (const radius of [5000, 15000]) {
    const elements = await queryOverpass(buildOverpassQuery(userLat, userLon, radius), signal);

    const seen = new Set<string>();
    units = elements
      .map((el, i) => {
        const unit = toHealthUnit(el, i, userLat, userLon);
        return unit && isPublicCandidate(unit, el.tags) ? unit : null;
      })
      .filter((u): u is HealthUnit => u !== null)
      .filter((u) => (seen.has(u.id) ? false : (seen.add(u.id), true)))
      .sort((a, b) => a.distanceKm - b.distanceKm);

    if (units.length > 0) break;
  }

  if (unitsCache.size >= CACHE_MAX_ENTRIES) {
    const oldest = unitsCache.keys().next().value;
    if (oldest !== undefined) unitsCache.delete(oldest);
  }
  unitsCache.set(key, { at: Date.now(), units });

  return units.slice(0, limit);
}
