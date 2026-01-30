
// Design-time source: `supported/gdpr/` (copied once; no runtime parsing).

export const SUPPORTED_GDPR_LIBRARY_VERSION = 'supported-gdpr-v0-subset@2026-01-28'

export const supportedRequirements = [
  
  {
    id: 'GDPR:Art30(1)(a)#1',
    citation: { article: 30, paragraph: '1', point: 'a' },
    actor: 'unknown',
    modality: 'must',
    requirement_text:
      "That record must contain the name and contact details of the controller and, where applicable, the joint controller, the controller's representative and the data protection officer."
  },
  {
    id: 'GDPR:Art30(1)(b)#1',
    citation: { article: 30, paragraph: '1', point: 'b' },
    actor: 'unknown',
    modality: 'must',
    requirement_text: 'That record must contain the purposes of the processing.'
  },
  {
    id: 'GDPR:Art30(1)(c)#1',
    citation: { article: 30, paragraph: '1', point: 'c' },
    actor: 'unknown',
    modality: 'must',
    requirement_text:
      'That record must contain a description of the categories of data subjects and of the categories of personal data.'
  },
  {
    id: 'GDPR:Art30(1)(d)#1',
    citation: { article: 30, paragraph: '1', point: 'd' },
    actor: 'unknown',
    modality: 'must',
    requirement_text:
      'That record must contain the categories of recipients to whom the personal data have been or will be disclosed, including recipients in third countries or international organisations.'
  },
  {
    id: 'GDPR:Art30(1)(e)#1',
    citation: { article: 30, paragraph: '1', point: 'e' },
    actor: 'unknown',
    modality: 'must',
    requirement_text:
      'That record must contain, where applicable, transfers of personal data to a third country or an international organisation, including the identification of that third country or international organisation and, for certain Article 49(1) transfers, documentation of suitable safeguards.'
  },
  {
    id: 'GDPR:Art30(1)(f)#1',
    citation: { article: 30, paragraph: '1', point: 'f' },
    actor: 'unknown',
    modality: 'must',
    requirement_text:
      'That record must contain, where possible, the envisaged time limits for erasure of the different categories of data.'
  },
  {
    id: 'GDPR:Art30(1)(g)#1',
    citation: { article: 30, paragraph: '1', point: 'g' },
    actor: 'unknown',
    modality: 'must',
    requirement_text:
      'That record must contain, where possible, a general description of the technical and organisational security measures referred to in Article 32(1).'
  },
  {
    id: 'GDPR:Art30(1)#1',
    citation: { article: 30, paragraph: '1', point: null },
    actor: 'controller',
    modality: 'must',
    requirement_text:
      "Each controller and, where applicable, the controller's representative must maintain a record of processing activities under its responsibility."
  },
  {
    id: 'GDPR:Art30(2)(a)#1',
    citation: { article: 30, paragraph: '2', point: 'a' },
    actor: 'both',
    modality: 'must',
    requirement_text:
      "Each processor and, where applicable, the processor's representative must maintain a record of processing categories on behalf of a controller, containing the name and contact details of the processor(s) and of each controller on behalf of which the processor is acting and, where applicable, the representative and the data protection officer."
  },
  {
    id: 'GDPR:Art30(2)(b)#1',
    citation: { article: 30, paragraph: '2', point: 'b' },
    actor: 'both',
    modality: 'must',
    requirement_text:
      'That processor record must contain the categories of processing carried out on behalf of each controller.'
  },
  {
    id: 'GDPR:Art30(2)(c)#1',
    citation: { article: 30, paragraph: '2', point: 'c' },
    actor: 'both',
    modality: 'must',
    requirement_text:
      'That processor record must contain, where applicable, transfers of personal data to a third country or an international organisation, including identification and suitable safeguards documentation where required.'
  },
  {
    id: 'GDPR:Art30(2)(d)#1',
    citation: { article: 30, paragraph: '2', point: 'd' },
    actor: 'both',
    modality: 'must',
    requirement_text:
      'That processor record must contain, where possible, a general description of the technical and organisational security measures referred to in Article 32(1).'
  },
  {
    id: 'GDPR:Art30(3)#1',
    citation: { article: 30, paragraph: '3', point: null },
    actor: 'unknown',
    modality: 'must',
    requirement_text: 'The records referred to in Article 30(1) and 30(2) must be in writing, including in electronic form.'
  },
  {
    id: 'GDPR:Art30(4)#1',
    citation: { article: 30, paragraph: '4', point: null },
    actor: 'both',
    modality: 'must',
    requirement_text:
      "The controller or the processor and, where applicable, the controller's or the processor's representative must make the record available to the supervisory authority on request."
  },
  {
    id: 'GDPR:Art30(5)#1',
    citation: { article: 30, paragraph: '5', point: null },
    actor: 'unknown',
    modality: 'must_not',
    requirement_text:
      'The obligations in Article 30(1) and 30(2) must not apply to an organisation employing fewer than 250 persons unless certain conditions apply (risk, not occasional, or special/criminal data).'
  },

  
  {
    id: 'GDPR:Art32(1)(a)#1',
    citation: { article: 32, paragraph: '1', point: 'a' },
    actor: 'both',
    modality: 'must',
    requirement_text:
      'The controller and the processor must implement appropriate technical and organisational measures to ensure a level of security appropriate to the risk, including as appropriate pseudonymisation and encryption of personal data.'
  },
  {
    id: 'GDPR:Art32(1)(b)#1',
    citation: { article: 32, paragraph: '1', point: 'b' },
    actor: 'both',
    modality: 'must',
    requirement_text:
      'The controller and the processor must implement measures to ensure ongoing confidentiality, integrity, availability and resilience of processing systems and services.'
  },
  {
    id: 'GDPR:Art32(1)(c)#1',
    citation: { article: 32, paragraph: '1', point: 'c' },
    actor: 'both',
    modality: 'must',
    requirement_text:
      'The controller and the processor must implement measures to restore availability and access to personal data in a timely manner in the event of a physical or technical incident.'
  },
  {
    id: 'GDPR:Art32(1)(d)#1',
    citation: { article: 32, paragraph: '1', point: 'd' },
    actor: 'both',
    modality: 'must',
    requirement_text:
      'The controller and the processor must implement a process for regularly testing, assessing and evaluating the effectiveness of technical and organisational measures for ensuring security of the processing.'
  },
  {
    id: 'GDPR:Art32(2)#1',
    citation: { article: 32, paragraph: '2', point: null },
    actor: 'unknown',
    modality: 'must',
    requirement_text:
      'In assessing the appropriate level of security, account must be taken of the risks presented by processing (destruction, loss, alteration, unauthorised disclosure or access).'
  },
  {
    id: 'GDPR:Art32(4)#1',
    citation: { article: 32, paragraph: '4', point: null },
    actor: 'both',
    modality: 'must',
    requirement_text:
      'The controller and processor must take steps to ensure that persons acting under their authority who have access to personal data do not process them except on instructions, unless required by law.'
  },

  
  {
    id: 'GDPR:Art28(1)#1',
    citation: { article: 28, paragraph: '1', point: null },
    actor: 'both',
    modality: 'conditional',
    requirement_text:
      'Where processing is carried out on behalf of a controller, the controller must use only processors providing sufficient guarantees to implement appropriate measures to meet GDPR requirements and protect data subject rights.',
    conditions_text: 'Where processing is to be carried out on behalf of a controller'
  },
  {
    id: 'GDPR:Art28(3)#1',
    citation: { article: 28, paragraph: '3', point: null },
    actor: 'both',
    modality: 'must',
    requirement_text:
      'Processing by a processor must be governed by a contract or other legal act that sets out subject-matter and duration, nature and purpose, type of personal data and categories of data subjects, and the obligations and rights of the controller.'
  },
  {
    id: 'GDPR:Art28(3)(c)#1',
    citation: { article: 28, paragraph: '3', point: 'c' },
    actor: 'processor',
    modality: 'must',
    requirement_text: 'That contract or other legal act must stipulate that the processor takes all measures required pursuant to Article 32.'
  },

  
  {
    id: 'GDPR:Art6(1)(a)#1',
    citation: { article: 6, paragraph: '1', point: 'a' },
    actor: 'unknown',
    modality: 'conditional',
    requirement_text:
      'Processing is lawful if the data subject has given consent to the processing of their personal data for one or more specific purposes.',
    conditions_text: 'Only if and to the extent that at least one of the following applies'
  },
  {
    id: 'GDPR:Art6(1)(b)#1',
    citation: { article: 6, paragraph: '1', point: 'b' },
    actor: 'unknown',
    modality: 'conditional',
    requirement_text:
      'Processing is lawful if it is necessary for performance of a contract with the data subject or to take steps at the request of the data subject prior to entering into a contract.',
    conditions_text: 'Only if and to the extent that at least one of the following applies'
  },
  {
    id: 'GDPR:Art6(1)(c)#1',
    citation: { article: 6, paragraph: '1', point: 'c' },
    actor: 'unknown',
    modality: 'conditional',
    requirement_text:
      'Processing is lawful if it is necessary for compliance with a legal obligation to which the controller is subject.',
    conditions_text: 'Only if and to the extent that at least one of the following applies'
  },
  {
    id: 'GDPR:Art6(1)(d)#1',
    citation: { article: 6, paragraph: '1', point: 'd' },
    actor: 'unknown',
    modality: 'conditional',
    requirement_text:
      'Processing is lawful if it is necessary to protect the vital interests of the data subject or another natural person.',
    conditions_text: 'Only if and to the extent that at least one of the following applies'
  },
  {
    id: 'GDPR:Art6(1)(e)#1',
    citation: { article: 6, paragraph: '1', point: 'e' },
    actor: 'unknown',
    modality: 'conditional',
    requirement_text:
      'Processing is lawful if it is necessary for performance of a task carried out in the public interest or in the exercise of official authority vested in the controller.',
    conditions_text: 'Only if and to the extent that at least one of the following applies'
  },
  {
    id: 'GDPR:Art6(1)(f)#1',
    citation: { article: 6, paragraph: '1', point: 'f' },
    actor: 'unknown',
    modality: 'conditional',
    requirement_text:
      'Processing is lawful if it is necessary for the purposes of legitimate interests pursued by the controller or a third party, except where overridden by the interests or fundamental rights and freedoms of the data subject.',
    conditions_text: 'Only if and to the extent that at least one of the following applies'
  },

  
  {
    id: 'GDPR:Art5(1)(a)#1',
    citation: { article: 5, paragraph: '1', point: 'a' },
    actor: 'unknown',
    modality: 'must',
    requirement_text:
      "Personal data must be processed lawfully, fairly and in a transparent manner in relation to the data subject ('lawfulness, fairness and transparency')."
  },
  {
    id: 'GDPR:Art5(1)(b)#1',
    citation: { article: 5, paragraph: '1', point: 'b' },
    actor: 'unknown',
    modality: 'must',
    requirement_text:
      "Personal data must be collected for specified, explicit and legitimate purposes and not further processed in a manner incompatible with those purposes ('purpose limitation')."
  },
  {
    id: 'GDPR:Art5(1)(c)#1',
    citation: { article: 5, paragraph: '1', point: 'c' },
    actor: 'unknown',
    modality: 'must',
    requirement_text:
      "Personal data must be adequate, relevant and limited to what is necessary in relation to the purposes for which they are processed ('data minimisation')."
  },
  {
    id: 'GDPR:Art5(1)(d)#1',
    citation: { article: 5, paragraph: '1', point: 'd' },
    actor: 'unknown',
    modality: 'must',
    requirement_text: "Personal data must be accurate and, where necessary, kept up to date ('accuracy')."
  },
  {
    id: 'GDPR:Art5(1)(e)#1',
    citation: { article: 5, paragraph: '1', point: 'e' },
    actor: 'unknown',
    modality: 'must',
    requirement_text:
      "Personal data must be kept in a form permitting identification of data subjects for no longer than is necessary for the purposes for which the personal data are processed ('storage limitation')."
  },
  {
    id: 'GDPR:Art5(1)(f)#1',
    citation: { article: 5, paragraph: '1', point: 'f' },
    actor: 'unknown',
    modality: 'must',
    requirement_text:
      "Personal data must be processed in a manner that ensures appropriate security of the personal data ('integrity and confidentiality')."
  },
  {
    id: 'GDPR:Art5(2)#1',
    citation: { article: 5, paragraph: '2', point: null },
    actor: 'controller',
    modality: 'must',
    requirement_text: "The controller must be responsible for, and be able to demonstrate compliance with, Article 5(1) ('accountability')."
  },

  
  {
    id: 'GDPR:Art33(1)#1',
    citation: { article: 33, paragraph: '1', point: null },
    actor: 'controller',
    modality: 'must',
    requirement_text:
      'In the case of a personal data breach, the controller must without undue delay and, where feasible, not later than 72 hours after becoming aware of it, notify the personal data breach to the supervisory authority, unless the breach is unlikely to result in a risk to the rights and freedoms of natural persons.'
  },
  {
    id: 'GDPR:Art33(2)#1',
    citation: { article: 33, paragraph: '2', point: null },
    actor: 'both',
    modality: 'must_not',
    requirement_text:
      'The processor must notify the controller without undue delay after becoming aware of a personal data breach.'
  },
  {
    id: 'GDPR:Art33(5)#1',
    citation: { article: 33, paragraph: '5', point: null },
    actor: 'controller',
    modality: 'must',
    requirement_text:
      'The controller must document any personal data breaches, including the facts relating to the breach, its effects and the remedial action taken.'
  },
  {
    id: 'GDPR:Art34(1)#1',
    citation: { article: 34, paragraph: '1', point: null },
    actor: 'controller',
    modality: 'conditional',
    requirement_text:
      'When a personal data breach is likely to result in a high risk to the rights and freedoms of natural persons, the controller must communicate the breach to the data subject without undue delay.'
  }
]
