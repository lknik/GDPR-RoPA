export const REQUIREMENT_CATEGORIES = [
  { id: 'lawful_basis', label: 'Lawful Basis' },
  { id: 'purpose_limitation', label: 'Purpose Limitation' },
  { id: 'data_minimization', label: 'Data Minimization' },
  { id: 'accuracy', label: 'Accuracy' },
  { id: 'storage_limitation', label: 'Storage Limitation' },
  { id: 'integrity_confidentiality', label: 'Integrity and Confidentiality' },
  { id: 'accountability', label: 'Accountability' },
  { id: 'transparency', label: 'Transparency' },
  { id: 'data_subject_rights', label: 'Data Subject Rights' },
  { id: 'special_categories', label: 'Special Categories' },
  { id: 'criminal_data', label: 'Criminal Data' },
  { id: 'processing_by_processors', label: 'Processing by Processors' },
  { id: 'transfers', label: 'Transfers' },
  { id: 'breach_notification', label: 'Breach Notification' },
  { id: 'dpia', label: 'DPIA' },
  { id: 'ropa', label: 'Records of Processing Activities' },
  { id: 'dpo', label: 'Data Protection Officers' },
  { id: 'supervisory_authority', label: 'Supervisory Authority' }
]

// Mapping consistent with `REQUIREMENTS-CATEGORIZATION.md`.
export const ARTICLE_TO_CATEGORIES = {
  5: [
    'purpose_limitation',
    'data_minimization',
    'accuracy',
    'storage_limitation',
    'integrity_confidentiality',
    'accountability'
  ],
  6: ['lawful_basis', 'purpose_limitation'],
  7: ['lawful_basis'],
  9: ['special_categories'],
  10: ['criminal_data'],
  12: ['transparency'],
  13: ['transparency'],
  14: ['transparency'],
  15: ['data_subject_rights'],
  16: ['data_subject_rights'],
  17: ['data_subject_rights'],
  18: ['data_subject_rights'],
  19: ['data_subject_rights'],
  20: ['data_subject_rights'],
  21: ['data_subject_rights'],
  22: ['data_subject_rights'],
  24: ['accountability', 'integrity_confidentiality'],
  25: ['accountability'],
  28: ['processing_by_processors'],
  29: ['processing_by_processors'],
  30: ['ropa'],
  32: ['integrity_confidentiality'],
  33: ['breach_notification'],
  34: ['breach_notification'],
  35: ['dpia'],
  37: ['dpo'],
  38: ['dpo'],
  39: ['supervisory_authority'],
  40: ['supervisory_authority'],
  41: ['supervisory_authority'],
  42: ['supervisory_authority'],
  43: ['supervisory_authority'],
  44: ['transfers'],
  45: ['transfers'],
  46: ['transfers'],
  47: ['transfers'],
  48: ['transfers'],
  49: ['transfers']
}

export function getCategoriesForRequirement(requirement) {
  const article = requirement?.citation?.article
  if (typeof article !== 'number') return ['accountability']
  return ARTICLE_TO_CATEGORIES[article] || ['accountability']
}

export function getPrimaryCategoryForRequirement(requirement) {
  return getCategoriesForRequirement(requirement)[0] || 'accountability'
}
