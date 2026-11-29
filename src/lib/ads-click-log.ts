import { neon } from '@neondatabase/serverless';

export interface AdsClickRecord {
  click_id: string;
  click_id_type: 'gclid' | 'gbraid' | 'wbraid';
  ip?: string;
  user_agent?: string;
  landing_path?: string;
  referer?: string;
  country?: string;
  region?: string;
  city?: string;
}

export async function logAdsClick(record: AdsClickRecord): Promise<void> {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    return;
  }

  try {
    const sql = neon(dbUrl);
    await sql`
      INSERT INTO ads_clicks (
        click_id,
        click_id_type,
        ip,
        user_agent,
        landing_path,
        referer,
        country,
        region,
        city
      ) VALUES (
        ${record.click_id},
        ${record.click_id_type},
        ${record.ip || null},
        ${record.user_agent || null},
        ${record.landing_path || null},
        ${record.referer || null},
        ${record.country || null},
        ${record.region || null},
        ${record.city || null}
      )
    `;
  } catch (error) {
    // Fail-silent design: never throw. Never log PII (IP, User Agent, Referer, click_id) in production,
    // but leave a data-free marker so failed writes are visible in the hosting logs.
    if (process.env.NODE_ENV !== 'production') {
      console.error('Error logging ads click to Neon:', error);
    } else {
      console.error('ads_click_log_failed', error instanceof Error ? error.name : 'unknown');
    }
  }
}

export interface CallTapRecord {
  kind: 'tel' | 'whatsapp';
  click_id: string | null;
  page_path: string | null;
  cta: string | null;
  ip: string;
  user_agent: string | null;
  country?: string;
  region?: string;
  city?: string;
}

// Same fail-silent rule as logAdsClick: a failed write never reaches the visitor.
export async function logCallTap(record: CallTapRecord): Promise<void> {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) return;

  try {
    const sql = neon(dbUrl);
    await sql`
      INSERT INTO ads_call_taps (kind, click_id, ip, user_agent, page_path, cta, country, region, city)
      VALUES (
        ${record.kind}, ${record.click_id}, ${record.ip}, ${record.user_agent}, ${record.page_path},
        ${record.cta}, ${record.country || null}, ${record.region || null}, ${record.city || null}
      )
    `;
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') {
      console.error('Error logging call tap to Neon:', error);
    } else {
      console.error('call_tap_log_failed', error instanceof Error ? error.name : 'unknown');
    }
  }
}
