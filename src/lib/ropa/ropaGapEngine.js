function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0
}

function normalizeSectionStatus(status) {
  if (status === 'some' || status === 'none' || status === 'unknown') return status
  return 'unknown'
}

function hasContactBasics(contact) {
  return isNonEmptyString(contact?.name)
}

function hasContactDetails(contact) {
  return isNonEmptyString(contact?.email) || isNonEmptyString(contact?.address)
}

function checkStatusAndItems(section, fieldPrefix) {
  const missing = []
  const status = normalizeSectionStatus(section?.status)

  if (status === 'unknown') {
    missing.push(`${fieldPrefix}.status`)
    return { ok: false, missing }
  }

  if (status === 'some') {
    const items = Array.isArray(section?.items) ? section.items : []
    if (items.length === 0) missing.push(`${fieldPrefix}.items`)
  }

  return { ok: missing.length === 0, missing }
}

function checkStatusAndText(section, textKey, fieldPrefix) {
  const missing = []
  const status = normalizeSectionStatus(section?.status)

  if (status === 'unknown') {
    missing.push(`${fieldPrefix}.status`)
    return { ok: false, missing }
  }

  if (status === 'some') {
    if (!isNonEmptyString(section?.[textKey])) missing.push(`${fieldPrefix}.${textKey}`)
  }

  return { ok: missing.length === 0, missing }
}

function checkOptionalContactSection(section, fieldPrefix) {
  // For "where applicable" roles: force an explicit choice between none/some/unknown.
  
  const missing = []
  const status = normalizeSectionStatus(section?.status)
  if (status === 'unknown') {
    missing.push(`${fieldPrefix}.status`)
    return { ok: false, missing }
  }
  if (status === 'some') {
    if (!hasContactBasics(section)) missing.push(`${fieldPrefix}.name`)
    if (!hasContactDetails(section)) missing.push(`${fieldPrefix}.email_or_address`)
  }
  return { ok: missing.length === 0, missing }
}

function checkContactList(section, fieldPrefix, { requireSome } = {}) {
  const missing = []
  const status = normalizeSectionStatus(section?.status)
  const entries = Array.isArray(section?.entries) ? section.entries : []

  if (status === 'unknown') {
    missing.push(`${fieldPrefix}.status`)
    return { ok: false, missing }
  }

  if (requireSome && status !== 'some') {
    missing.push(`${fieldPrefix}.status`)
    return { ok: false, missing }
  }

  if (status === 'some') {
    if (entries.length === 0) {
      missing.push(`${fieldPrefix}.entries`)
    } else {
      const hasAtLeastOneNamed = entries.some(e => hasContactBasics(e))
      if (!hasAtLeastOneNamed) missing.push(`${fieldPrefix}.entries.name`)
    }
  }

  return { ok: missing.length === 0, missing }
}

function checkTransfers(transfers) {
  const missing = []
  const status = normalizeSectionStatus(transfers?.status)
  if (status === 'unknown') {
    missing.push('transfers.status')
    return { ok: false, missing }
  }

  if (status === 'some') {
    const locations = Array.isArray(transfers?.locations) ? transfers.locations : []
    if (locations.length === 0) missing.push('transfers.locations')
    if (!isNonEmptyString(transfers?.safeguards)) missing.push('transfers.safeguards')
  }

  return { ok: missing.length === 0, missing }
}

export const ROPA_CHECKS = [
  
  {
    role: 'controller',
    clause: '30(1)(a)',
    requirementId: 'GDPR:Art30(1)(a)#1',
    title: 'Contacts',
    check(pa) {
      const missing = []
      const controller = pa?.contacts?.controller
      if (!hasContactBasics(controller)) missing.push('contacts.controller.name')
      if (!hasContactDetails(controller)) missing.push('contacts.controller.email_or_address')

      const rep = checkOptionalContactSection(pa?.contacts?.representative, 'contacts.representative')
      missing.push(...rep.missing)

      const dpo = checkOptionalContactSection(pa?.contacts?.dpo, 'contacts.dpo')
      missing.push(...dpo.missing)

      return { ok: missing.length === 0, missingFields: missing }
    }
  },
  {
    role: 'joint',
    clause: '30(1)(a)',
    requirementId: 'GDPR:Art30(1)(a)#1',
    title: 'Contacts',
    check(pa) {
      const missing = []
      const controller = pa?.contacts?.controller
      if (!hasContactBasics(controller)) missing.push('contacts.controller.name')
      if (!hasContactDetails(controller)) missing.push('contacts.controller.email_or_address')

      const joint = checkContactList(pa?.contacts?.jointControllers, 'contacts.jointControllers', {
        requireSome: true
      })
      missing.push(...joint.missing)

      const rep = checkOptionalContactSection(pa?.contacts?.representative, 'contacts.representative')
      missing.push(...rep.missing)

      const dpo = checkOptionalContactSection(pa?.contacts?.dpo, 'contacts.dpo')
      missing.push(...dpo.missing)

      return { ok: missing.length === 0, missingFields: missing }
    }
  },
  {
    role: 'controller',
    clause: '30(1)(b)',
    requirementId: 'GDPR:Art30(1)(b)#1',
    title: 'Purposes',
    check(pa) {
      const res = checkStatusAndItems(pa?.purposes, 'purposes')
      return { ok: res.ok, missingFields: res.missing }
    }
  },
  {
    role: 'joint',
    clause: '30(1)(b)',
    requirementId: 'GDPR:Art30(1)(b)#1',
    title: 'Purposes',
    check(pa) {
      const res = checkStatusAndItems(pa?.purposes, 'purposes')
      return { ok: res.ok, missingFields: res.missing }
    }
  },
  {
    role: 'controller',
    clause: '30(1)(c)',
    requirementId: 'GDPR:Art30(1)(c)#1',
    title: 'Categories (data subjects and personal data)',
    check(pa) {
      const missing = []
      const ds = checkStatusAndItems(pa?.categories?.dataSubjects, 'categories.dataSubjects')
      const pd = checkStatusAndItems(pa?.categories?.personalData, 'categories.personalData')
      missing.push(...ds.missing, ...pd.missing)
      return { ok: missing.length === 0, missingFields: missing }
    }
  },
  {
    role: 'joint',
    clause: '30(1)(c)',
    requirementId: 'GDPR:Art30(1)(c)#1',
    title: 'Categories (data subjects and personal data)',
    check(pa) {
      const missing = []
      const ds = checkStatusAndItems(pa?.categories?.dataSubjects, 'categories.dataSubjects')
      const pd = checkStatusAndItems(pa?.categories?.personalData, 'categories.personalData')
      missing.push(...ds.missing, ...pd.missing)
      return { ok: missing.length === 0, missingFields: missing }
    }
  },
  {
    role: 'controller',
    clause: '30(1)(d)',
    requirementId: 'GDPR:Art30(1)(d)#1',
    title: 'Recipients',
    check(pa) {
      const res = checkStatusAndItems(pa?.recipients, 'recipients')
      return { ok: res.ok, missingFields: res.missing }
    }
  },
  {
    role: 'joint',
    clause: '30(1)(d)',
    requirementId: 'GDPR:Art30(1)(d)#1',
    title: 'Recipients',
    check(pa) {
      const res = checkStatusAndItems(pa?.recipients, 'recipients')
      return { ok: res.ok, missingFields: res.missing }
    }
  },
  {
    role: 'controller',
    clause: '30(1)(e)',
    requirementId: 'GDPR:Art30(1)(e)#1',
    title: 'Transfers',
    check(pa) {
      const res = checkTransfers(pa?.transfers)
      return { ok: res.ok, missingFields: res.missing }
    }
  },
  {
    role: 'joint',
    clause: '30(1)(e)',
    requirementId: 'GDPR:Art30(1)(e)#1',
    title: 'Transfers',
    check(pa) {
      const res = checkTransfers(pa?.transfers)
      return { ok: res.ok, missingFields: res.missing }
    }
  },
  {
    role: 'controller',
    clause: '30(1)(f)',
    requirementId: 'GDPR:Art30(1)(f)#1',
    title: 'Retention',
    check(pa) {
      const res = checkStatusAndText(pa?.retention, 'timeLimits', 'retention')
      return { ok: res.ok, missingFields: res.missing }
    }
  },
  {
    role: 'joint',
    clause: '30(1)(f)',
    requirementId: 'GDPR:Art30(1)(f)#1',
    title: 'Retention',
    check(pa) {
      const res = checkStatusAndText(pa?.retention, 'timeLimits', 'retention')
      return { ok: res.ok, missingFields: res.missing }
    }
  },
  {
    role: 'controller',
    clause: '30(1)(g)',
    requirementId: 'GDPR:Art30(1)(g)#1',
    title: 'Security',
    check(pa) {
      const res = checkStatusAndText(pa?.security, 'generalDescription', 'security')
      return { ok: res.ok, missingFields: res.missing }
    }
  },
  {
    role: 'joint',
    clause: '30(1)(g)',
    requirementId: 'GDPR:Art30(1)(g)#1',
    title: 'Security',
    check(pa) {
      const res = checkStatusAndText(pa?.security, 'generalDescription', 'security')
      return { ok: res.ok, missingFields: res.missing }
    }
  },

  
  {
    role: 'processor',
    clause: '30(2)(a)',
    requirementId: 'GDPR:Art30(2)(a)#1',
    title: 'Contacts',
    check(pa) {
      const missing = []
      const processor = pa?.contacts?.processor
      if (!hasContactBasics(processor)) missing.push('contacts.processor.name')
      if (!hasContactDetails(processor)) missing.push('contacts.processor.email_or_address')

      const controllers = checkContactList(pa?.contacts?.controllersOnBehalfOf, 'contacts.controllersOnBehalfOf', {
        requireSome: true
      })
      missing.push(...controllers.missing)

      const rep = checkOptionalContactSection(pa?.contacts?.representative, 'contacts.representative')
      missing.push(...rep.missing)

      const dpo = checkOptionalContactSection(pa?.contacts?.dpo, 'contacts.dpo')
      missing.push(...dpo.missing)

      return { ok: missing.length === 0, missingFields: missing }
    }
  },
  {
    role: 'processor',
    clause: '30(2)(b)',
    requirementId: 'GDPR:Art30(2)(b)#1',
    title: 'Categories of processing',
    check(pa) {
      const res = checkStatusAndItems(pa?.categories?.processingCategories, 'categories.processingCategories')
      return { ok: res.ok, missingFields: res.missing }
    }
  },
  {
    role: 'processor',
    clause: '30(2)(c)',
    requirementId: 'GDPR:Art30(2)(c)#1',
    title: 'Transfers',
    check(pa) {
      const res = checkTransfers(pa?.transfers)
      return { ok: res.ok, missingFields: res.missing }
    }
  },
  {
    role: 'processor',
    clause: '30(2)(d)',
    requirementId: 'GDPR:Art30(2)(d)#1',
    title: 'Security',
    check(pa) {
      const res = checkStatusAndText(pa?.security, 'generalDescription', 'security')
      return { ok: res.ok, missingFields: res.missing }
    }
  }
]

export function getRopaChecksForRole(role) {
  const normalizedRole = role === 'joint' || role === 'processor' ? role : 'controller'
  return ROPA_CHECKS.filter(c => c.role === normalizedRole)
}

export function ropaGapEngine(processingActivity) {
  const role = processingActivity?.role
  const checks = getRopaChecksForRole(role)

  const gaps = []
  for (const check of checks) {
    const res = check.check(processingActivity)
    if (!res.ok) {
      gaps.push({
        requirementId: check.requirementId,
        clause: check.clause,
        title: check.title,
        missingFieldIds: res.missingFields
      })
    }
  }

  return gaps
}
