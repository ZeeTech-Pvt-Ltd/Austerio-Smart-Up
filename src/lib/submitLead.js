// Shared lead-submission helper for the Austerio Smart Up signup form.
// Posts JSON to the meridianc integration endpoint, which assigns the real
// account password and the visitor's IP server-side. The wire format is eight
// keys: email, firstName, lastName, phone, offerName, custom1 (site origin),
// custom2 (page URL), custom3 (the literal "a"). No password key is sent.
//
// Content-Type: application/json is load-bearing. A form-encoded body
// arrives at the relay as six empty strings and comes back "Enter first
// name." no matter what was typed.
const ENDPOINT = 'https://meridianc-au.com/webactive-gb.php'
const OFFER_NAME = 'AusterioSmartUp-Site'
const SITE = 'https://austeriosmart-up.com'

export async function submitLead({ firstName, lastName, email, phone }, signal) {
  // The page the visitor is on when they press the button. The contact form
  // and the homepage form submit from different URLs, and the relay records
  // which one the lead came from. Falls back to the site root outside a browser.
  const pageUrl =
    typeof window === 'undefined'
      ? `${SITE}/`
      : `${window.location.origin}${window.location.pathname}`

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    // Never send ip: the relay adds it server-side.
    body: JSON.stringify({
      email,
      firstName,
      lastName,
      phone,
      offerName: OFFER_NAME,
      custom1: SITE,
      custom2: pageUrl,
      custom3: 'a',
    }),
    signal,
  })

  // An empty or non-JSON body must never be read as a success.
  let body = null
  try {
    body = await res.json()
  } catch {
    body = null
  }

  return { ok: res.ok, status: res.status, body }
}

// The relay appends an internal support code like " (#8plo9)" to some
// messages. It is noise for a visitor, so strip it before showing anything.
export function cleanServerMessage(message) {
  return String(message || '')
    .replace(/\s*\(#[A-Za-z0-9]+\)\s*$/, '')
    .trim()
}

// _debug.affilix_raw parses to { errors: [{ code, message }] }. The relay's
// field codes let a rejection land on the field that caused it.
const FIELD_BY_CODE = {
  '10001': 'firstName',
  '10006': 'firstName',
  '10002': 'lastName',
  '10007': 'lastName',
  '10003': 'email',
  '10008': 'email',
  '10005': 'phone',
}

export function relayFieldErrors(body) {
  const raw = body?._debug?.affilix_raw
  if (!raw) return {}

  let parsed = raw
  if (typeof raw === 'string') {
    try {
      parsed = JSON.parse(raw)
    } catch {
      return {}
    }
  }

  const list = Array.isArray(parsed?.errors) ? parsed.errors : []
  const out = {}
  for (const entry of list) {
    const field = FIELD_BY_CODE[String(entry?.code)]
    const message = cleanServerMessage(entry?.message)
    if (field && message) out[field] = message
  }
  return out
}
