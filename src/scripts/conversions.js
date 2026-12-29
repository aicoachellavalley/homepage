// Use explicit intent labels. Never forward event details, input, href or attribution.
const actions = new Set(['business_hub_email_clicked', 'consulting_email_clicked', 'agent_ready_email_clicked', 'schedule_clicked']);
export function installConversions(doc) {
  function record(event) {
    if (globalThis.navigator?.globalPrivacyControl || globalThis.navigator?.doNotTrack === '1') return;
    void fetch('/api/usage', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      credentials: 'omit', referrerPolicy: 'no-referrer', mode: 'same-origin',
      keepalive: true, body: JSON.stringify({ event }),
    }).catch(() => {});
  }
  doc.addEventListener('aicv:diagnostic-complete', () => record('agent_preview_completed'));
  doc.addEventListener('submit', e => {
    if (!e.isTrusted) return;
    const action = e.target?.dataset?.conversion;
    if (action === 'agent_ready_email_clicked' || action === 'business_hub_email_clicked') record(action);
  });
  doc.addEventListener('click', e => {
    if (e.defaultPrevented || !e.isTrusted) return;
    const action = e.target?.closest?.('a[data-conversion]')?.dataset.conversion;
    if (actions.has(action)) record(action);
  });
}
