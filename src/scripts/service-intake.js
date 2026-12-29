// Prepare a local email draft; this never submits a form to AICV or sends email.
const subjects = {
  'agent-ready': 'Agent Ready request',
  'business-hub': 'ChatGPT Business Hub setup request',
};
export function buildIntakeMailto(kind, fields) {
  if (!Object.hasOwn(subjects, kind)) throw new Error('Unknown service');
  const lines = [
    'Business: ' + fields.business,
    'Website: ' + fields.website,
    'City/location: ' + fields.city,
    'Contact email: ' + fields.email,
  ];
  if (kind === 'business-hub') lines.push('Can you claim your listing? ' + fields.eligibility);
  else lines.push('Information to check: ' + (fields.scope || 'Not yet specified'));
  return 'mailto:sat@aicv.co?subject=' + encodeURIComponent(subjects[kind]) +
    '&body=' + encodeURIComponent(lines.join('\n'));
}

export function installServiceIntakes(doc) {
  for (const form of doc.querySelectorAll('[data-service-intake]')) {
    form.addEventListener('submit', event => {
      event.preventDefault();
      const fields = Object.fromEntries(new FormData(form));
      location.href = buildIntakeMailto(form.dataset.serviceIntake, fields);
    });
    form.querySelector('fieldset').disabled = false;
    form.hidden = false;
  }
}
