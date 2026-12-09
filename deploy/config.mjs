// The existing VC03 installer writes literal KEY=value lines. Never source these
// files or interpolate credentials containing shell or Compose metacharacters.
export function parseAssignments(text) {
  const values = Object.create(null);
  for (const line of text.split(/\r?\n/)) {
    const split = line.indexOf('=');
    if (split > 0 && !line.startsWith('#')) values[line.slice(0, split)] = line.slice(split + 1);
  }
  return values;
}

export function clientConfig(credentials, grants) {
  const c = parseAssignments(credentials);
  if (!c.OFFICERND_CLIENT_ID || !c.OFFICERND_CLIENT_SECRET || !c.OFFICERND_ORG) {
    throw Error('Set client ID, client secret and organization in the credentials file');
  }
  if (!/^[\w-]+$/.test(c.OFFICERND_ORG)) throw Error('Invalid organization slug');
  // Previous systemd and Compose installers quote the entire scope list.
  const raw = (parseAssignments(grants).OFFICERND_SCOPES ?? '').trim().replace(/^"(.*)"$/, '$1');
  const scopes = [...new Set(raw.split(/[,\s]+/).filter(Boolean))];
  if (!scopes.length) throw Error('Missing OfficeRnD scopes');
  return {
    clientId: c.OFFICERND_CLIENT_ID,
    clientSecret: c.OFFICERND_CLIENT_SECRET,
    organizationSlug: c.OFFICERND_ORG,
    apiVersion: 'v2',
    scopes,
    logLevel: 'silent',
  };
}
