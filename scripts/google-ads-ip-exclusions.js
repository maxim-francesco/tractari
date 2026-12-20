/* global AdsApp, UrlFetchApp, MailApp, Logger */
/**
 * Google Ads script (Instrumente → Acțiuni în bloc → Scripturi), programat din oră în oră.
 * NU rulează în Node: se lipește în contul Google Ads 126-774-8882.
 *
 * Ține la zi excluderile de IP ale campaniei:
 *  - adaugă adresele din `active`: liniile fixe (Wi-Fi) folosite de browserele urmărite, 14 zile
 *    de la ultima vizită; VPN-urile lor, 7 zile, apoi din nou dacă revin; orice adresă cu 3
 *    clicuri diferite pe reclamă într-o oră (pe date mobile, doar o zi);
 *  - scoate adresele din `expired` (mai vechi: operatorul le-a dat altor abonați);
 *  - nu atinge nicio altă excludere din campanie.
 * Lista vine de la /api/ads-ip-exclusions, care o calculează din jurnalul site-ului.
 *
 * Înainte de prima rulare: completează KEY și rulează „Previzualizare”.
 */

const ENDPOINT = 'https://www.tractarimasinisibiu.ro/api/ads-ip-exclusions';
// Valoarea ADS_EXCLUSIONS_KEY din .env.local (deschide doar lista de excluderi).
const KEY = 'PUNE_AICI_CHEIA_ADS_REPORT_KEY';
const CAMPAIGN_ID = '24336063344';
// Adresa care primește un e-mail la fiecare modificare; gol = fără e-mail.
const NOTIFY_EMAIL = '';
// Google acceptă cel mult 500 de excluderi de IP pe campanie.
const MAX_EXCLUSIONS = 500;

const bareIp = (address) => String(address).replace(/\/32$/, '');

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- entry point called by Google Ads
function main() {
  const response = UrlFetchApp.fetch(ENDPOINT, { headers: { 'X-API-Key': KEY }, muteHttpExceptions: true });
  if (response.getResponseCode() !== 200) {
    throw new Error('Lista de excluderi nu a putut fi citită: HTTP ' + response.getResponseCode());
  }
  const plan = JSON.parse(response.getContentText());
  const active = (plan.active || []).map((entry) => entry.ip);
  const expired = (plan.expired || []).map((entry) => entry.ip);

  const customerId = AdsApp.currentAccount().getCustomerId().replace(/-/g, '');
  const campaign = 'customers/' + customerId + '/campaigns/' + CAMPAIGN_ID;

  // Excluderile de IP existente: adresă → numele resursei.
  const existing = {};
  const rows = AdsApp.search(
    'SELECT campaign_criterion.resource_name, campaign_criterion.ip_block.ip_address ' +
    'FROM campaign_criterion ' +
    "WHERE campaign.id = " + CAMPAIGN_ID + " AND campaign_criterion.type = 'IP_BLOCK'"
  );
  while (rows.hasNext()) {
    const criterion = rows.next().campaignCriterion;
    existing[bareIp(criterion.ipBlock.ipAddress)] = criterion.resourceName;
  }

  const toRemove = expired.filter((ip) => existing[ip]);
  const room = MAX_EXCLUSIONS - Object.keys(existing).length + toRemove.length;
  const toAdd = active.filter((ip) => !existing[ip]).slice(0, Math.max(room, 0));

  const operations = toRemove
    .map((ip) => ({ campaignCriterionOperation: { remove: existing[ip] } }))
    .concat(toAdd.map((ip) => ({
      campaignCriterionOperation: { create: { campaign: campaign, negative: true, ipBlock: { ipAddress: ip } } },
    })));

  if (operations.length === 0) {
    Logger.log('Nimic de schimbat. Excluderi de IP în campanie: ' + Object.keys(existing).length);
    return;
  }

  const results = AdsApp.mutateAll(operations);
  const failures = [];
  results.forEach((result, index) => {
    if (!result.isSuccessful()) failures.push(index + ': ' + result.getErrorMessages().join('; '));
  });

  const summary = [
    'Adăugate: ' + (toAdd.join(', ') || 'niciuna'),
    'Scoase: ' + (toRemove.join(', ') || 'niciuna'),
    failures.length ? 'Erori: ' + failures.join(' | ') : 'Fără erori.',
  ].join('\n');
  Logger.log(summary);

  if (NOTIFY_EMAIL && !AdsApp.getExecutionInfo().isPreview()) {
    MailApp.sendEmail(NOTIFY_EMAIL, 'Tractări Sibiu: excluderi de IP actualizate', summary);
  }
  if (failures.length) throw new Error('Unele modificări nu s-au aplicat: ' + failures.join(' | '));
}
