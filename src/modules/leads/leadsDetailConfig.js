/** @type {import('../configTypes.js').ModuleConfig} */
export const leadsDetailConfig = {
  // ── Module Identity ────────────────────────────────────────────────────
  module: 'leads',
  moduleLabel: 'Lead',
  pluralLabel: 'Leads',
  recordLabelField: 'firstName',
  recordTitleFields: ['firstName', 'lastName'],

  // ── Left Panel ─────────────────────────────────────────────────────────
  leftPanel: {
    avatarField: 'firstName',
    aboutFields: ['email', 'phone', 'contactOwner', 'lastContacted'],
    actionButtons: ['whatsapp', 'email', 'call', 'sms'],
    showTags: true,
    showComments: true,
    showCheckin: true,
  },

  // ── Stage Bar ──────────────────────────────────────────────────────────
  stages: {
    enabled: true,
    items: [
      { key: 'new', label: 'New', celebrate: false, fields: [] },
      { key: 'assigned', label: 'Assigned', celebrate: false, fields: ['leadOwner', 'leadSource'] },
      { key: 'in_process', label: 'In Process', celebrate: false, fields: ['companySize', 'industry', 'productInterest'] },
      { key: 'qualified', label: 'Qualified', celebrate: false, fields: ['annualRevenue', 'budgetRange', 'decisionTimeline'] },
      { key: 'converted', label: 'Converted', celebrate: true, fields: ['competitor', 'painPoints', 'description'] },
    ],
    celebrationStage: 'converted',
    statusField: 'leadStatus',
    statusMap: {
      new: 'New',
      assigned: 'Assigned',
      in_process: 'In Process',
      qualified: 'Qualified',
      converted: 'Converted',
    },
    closedLostValue: 'Closed Lost',
    lostReasons: [
      'Not interested',
      'No budget',
      'Went with a competitor',
      'Bad contact / wrong number',
      'Timing not right',
      'Already a customer',
      'Duplicate lead',
      'Other',
    ],
  },

  // ── Center Tabs ────────────────────────────────────────────────────────
  tabs: [
    {
      key: 'overview',
      label: 'Overview',
      panels: [
        {
          key: 'lead_info',
          type: 'fields',
          title: 'Lead Information',
          collapsible: true,
          defaultOpen: true,
          layout: 'grid-2',
          fields: [
            'company',
            'leadSource',
            'leadOwner',
            'companySize',
            'industry',
            'annualRevenue',
            'region',
            'dealValue',
            'productInterest',
            'createdDate',
            'website',
          ],
        },
        {
          key: 'additional',
          type: 'fields',
          title: 'Additional Details',
          collapsible: true,
          defaultOpen: true,
          layout: 'grid-2',
          fields: [
            'competitor',
            'competitorDetail',
            'budgetRange',
            'decisionTimeline',
            'painPoints',
            'notes',
            'description',
          ],
        },
      ],
    },
    {
      key: 'qualification',
      label: 'Qualification',
      panels: [
        {
          key: 'qualification_scores',
          type: 'fields',
          title: 'Lead Scoring',
          collapsible: true,
          defaultOpen: true,
          layout: 'grid-2',
          fields: [
            'leadScore',
            'qualificationStatus',
            'bant_budget',
            'bant_authority',
            'bant_need',
            'bant_timing',
          ],
        },
        {
          key: 'decision_info',
          type: 'fields',
          title: 'Decision Details',
          collapsible: true,
          defaultOpen: true,
          layout: 'grid-2',
          fields: [
            'decisionMaker',
            'decisionTimeline',
            'budgetRange',
            'estimatedDealSize',
            'numberOfUsers',
            'currentSolution',
            'reasonForChange',
          ],
        },
      ],
    },
    {
      key: 'source_campaign',
      label: 'Source & Campaign',
      panels: [
        {
          key: 'source_details',
          type: 'fields',
          title: 'Lead Source Details',
          collapsible: true,
          defaultOpen: true,
          layout: 'grid-2',
          fields: [
            'leadSource',
            'referredBy',
            'campaignName',
            'campaignType',
            'utmSource',
            'utmMedium',
            'utmCampaign',
            'landingPage',
          ],
        },
        {
          key: 'engagement_info',
          type: 'fields',
          title: 'Engagement',
          collapsible: true,
          defaultOpen: true,
          layout: 'grid-2',
          fields: [
            'emailsOpened',
            'linksClicked',
            'pagesVisited',
            'formFillDate',
            'firstTouchDate',
            'lastTouchDate',
          ],
        },
      ],
    },
    {
      key: 'contact_details',
      label: 'Contact Details',
      panels: [
        {
          key: 'personal_info',
          type: 'fields',
          title: 'Personal Information',
          collapsible: true,
          defaultOpen: true,
          layout: 'grid-2',
          fields: [
            'salutation',
            'firstName',
            'lastName',
            'email',
            'phone',
            'mobilePhone',
            'jobTitle',
            'department',
          ],
        },
        {
          key: 'lead_address',
          type: 'fields',
          title: 'Address',
          collapsible: true,
          defaultOpen: true,
          layout: 'grid-2',
          fields: ['street', 'city', 'state', 'country', 'postalCode'],
        },
        {
          key: 'social_profiles',
          type: 'fields',
          title: 'Social Profiles',
          collapsible: true,
          defaultOpen: false,
          layout: 'grid-2',
          fields: ['linkedIn', 'twitter', 'skype'],
        },
      ],
    },
    {
      key: 'follow_up',
      label: 'Follow-up & Assignment',
      panels: [
        {
          key: 'follow_up_info',
          type: 'fields',
          title: 'Follow-up Details',
          collapsible: true,
          defaultOpen: true,
          layout: 'grid-2',
          fields: [
            'contactOwner',
            'leadOwner',
            'lastContacted',
            'nextFollowUpDate',
            'nextFollowUpType',
            'followUpNote',
            'callbackScheduled',
            'assignedTeleCaller',
          ],
        },
        {
          key: 'nurture_info',
          type: 'fields',
          title: 'Nurture Track',
          collapsible: true,
          defaultOpen: true,
          layout: 'grid-2',
          fields: [
            'nurtureStage',
            'nurtureSequence',
            'sequenceStep',
            'droppedFromSequence',
            'convertedDate',
            'convertedTo',
          ],
        },
      ],
    },
    {
      key: 'conversion',
      label: 'Conversion Details',
      panels: [
        {
          key: 'conversion_info',
          type: 'fields',
          title: 'Conversion Information',
          collapsible: true,
          defaultOpen: true,
          layout: 'grid-2',
          fields: [
            'isConverted',
            'convertedDate',
            'convertedTo',
            'convertedAccount',
            'convertedContact',
            'convertedDeal',
            'conversionOwner',
          ],
        },
        {
          key: 'disqualification_info',
          type: 'fields',
          title: 'Disqualification',
          collapsible: true,
          defaultOpen: false,
          layout: 'grid-2',
          fields: ['disqualifiedReason', 'disqualifiedDate', 'disqualifiedBy'],
        },
      ],
    },
    {
      key: 'activities',
      label: 'History',
      panels: [
        {
          key: 'activity_timeline',
          type: 'activity',
          title: 'History',
          collapsible: true,
          defaultOpen: true,
          activityTypes: ['meeting', 'task', 'comment'],
          subTabs: ['All', 'Calls', 'Emails', 'Meetings', 'Tasks', 'Notes'],
        },
      ],
    },
  ],

  // ── Right Panel ────────────────────────────────────────────────────────
  rightPanel: {
    quickInsights: {
      assignedField: 'leadOwner',
      assignedLabel: 'Lead Owner',
      followUpField: 'nextFollowUpDate',
      followUpTypeField: 'nextFollowUpType',
      lastContactedField: 'lastContacted',
    },
    relatedModules: {
      enabled: true,
      // History is surfaced automatically (via historyTab) above this list.
      // Real-world lead relationships: the contact/account/opportunity a lead
      // converts into, plus file attachments.
      modules: [
        { key: 'attachments', createOnly: true },
        'contacts',
        'accounts',
        'opportunities',
      ],
    },
  },

  // ── Field Registry ─────────────────────────────────────────────────────
  fields: {
    // Core identity
    salutation: {
      label: 'Salutation',
      type: 'select',
      editable: true,
      options: ['Mr.', 'Ms.', 'Mrs.', 'Dr.', 'Prof.'],
    },
    firstName: { label: 'First Name', type: 'text', editable: true },
    lastName: { label: 'Last Name', type: 'text', editable: true },
    company: { label: 'Company', type: 'text', editable: true },
    email: { label: 'Email', type: 'email', editable: true, verifiedAtKey: 'emailVerifiedAt' },
    phone: { label: 'Phone Number', type: 'phone', editable: true, verifiedAtKey: 'phoneVerifiedAt' },
    mobilePhone: { label: 'Mobile Phone', type: 'phone', editable: true },
    jobTitle: { label: 'Job Title', type: 'text', editable: true },
    department: { label: 'Department', type: 'text', editable: true },
    contactOwner: {
      label: 'Contact Owner',
      type: 'relate',
      editable: true,
      relateModule: 'contacts',
      relateLabelField: 'firstName',
      // Inline Edit mapping: choosing a Contact Owner auto-fills the lead's
      // Job Title and Department from that contact record (one batched save).
      mapping: {
        mapsTo: [
          { field: 'jobTitle', from: 'jobTitle' },
          { field: 'department', from: 'department' },
        ],
      },
    },
    leadOwner: { label: 'Lead Owner', type: 'relate', editable: true, relateModule: 'contacts', relateLabelField: 'firstName' },
    lastContacted: { label: 'Last Contacted', type: 'datetime', editable: false },

    // Status & Stage
    leadStatus: {
      label: 'Lead Status',
      type: 'select',
      editable: true,
      options: ['New', 'Assigned', 'In Process', 'Qualified', 'Converted', 'Closed Lost'],
    },

    // Overview
    leadSource: {
      label: 'Lead Source',
      type: 'select',
      editable: true,
      options: ['Website — Demo Request', 'LinkedIn', 'Referral', 'Cold Call', 'Campaign', 'Event'],
    },
    companySize: {
      label: 'Company Size',
      type: 'select',
      editable: true,
      options: ['1-50 employees', '51-200 employees', '250–500 employees', '500+ employees'],
    },
    industry: {
      label: 'Industry',
      type: 'select',
      editable: true,
      options: ['Technology / SaaS', 'Software', 'Finance', 'Healthcare', 'Manufacturing'],
    },
    annualRevenue: {
      label: 'Annual Revenue',
      type: 'select',
      editable: true,
      options: ['$10M - $20M', '$45M – $60M', '$100M+'],
    },
    productInterest: { label: 'Product Interest', type: 'text', editable: true },
    region: {
      label: 'Region',
      type: 'select',
      editable: true,
      options: ['Mumbai', 'Bangalore', 'Chennai', 'Pune', 'Hyderabad', 'Delhi NCR', 'Kolkata'],
    },
    dealValue: { label: 'Estimated Deal Value', type: 'currency', editable: true, currency: 'INR' },
    notes: { label: 'Notes', type: 'textarea', editable: true },
    createdDate: { label: 'Created Date', type: 'date', editable: false },
    website: { label: 'Website', type: 'url', editable: true },
    competitor: { label: 'Competitor', type: 'select', editable: true, required: true, options: ['Salesforce', 'HubSpot', 'Zoho CRM', 'Freshsales', 'Pipedrive', 'Microsoft Dynamics 365', 'Salesforce Essentials', 'HubSpot CRM', 'Other'] },
    competitorDetail: { label: 'Specify Competitor', type: 'text', editable: true, required: true, dependsOn: { field: 'competitor', value: 'Other' } },
    budgetRange: {
      label: 'Budget Range',
      type: 'select',
      editable: true,
      options: ['$50K - $100K', '$100K – $150K', '$150K+'],
    },
    decisionTimeline: {
      label: 'Decision Timeline',
      type: 'select',
      editable: true,
      options: ['Q1 2026', 'Q2 2026', 'Q3 2026', 'Q4 2026'],
    },
    painPoints: { label: 'Pain Points', type: 'text', editable: true },
    description: { label: 'Description', type: 'textarea', editable: true },
    status: {
      label: 'Status',
      type: 'select',
      editable: true,
      options: ['Active', 'Inactive', 'Archived'],
    },

    // Qualification
    leadScore: { label: 'Lead Score', type: 'number', editable: false },
    qualificationStatus: {
      label: 'Qualification Status',
      type: 'select',
      editable: true,
      options: ['Unqualified', 'Partially Qualified', 'Qualified', 'Disqualified'],
    },
    bant_budget: {
      label: 'Budget (BANT)',
      type: 'select',
      editable: true,
      options: ['Confirmed', 'Estimated', 'No Budget', 'Unknown'],
    },
    bant_authority: {
      label: 'Authority (BANT)',
      type: 'select',
      editable: true,
      options: ['Decision Maker', 'Influencer', 'End User', 'Unknown'],
    },
    bant_need: {
      label: 'Need (BANT)',
      type: 'select',
      editable: true,
      options: ['Critical', 'Strong', 'Moderate', 'Low', 'Unknown'],
    },
    bant_timing: {
      label: 'Timeline (BANT)',
      type: 'select',
      editable: true,
      options: ['Immediate', 'Within 3 months', 'Within 6 months', 'No timeline'],
    },
    decisionMaker: { label: 'Decision Maker', type: 'text', editable: true },
    // Formula field: derived from Deal Value and Number of Users. Inline-locked —
    // it and both its inputs show a lock and route to the full Edit Page, where
    // all inputs are visible and recalculation is consistent.
    estimatedDealSize: {
      label: 'Estimated Deal Size',
      type: 'currency',
      editable: true,
      currency: 'INR',
      formula: { inputs: ['dealValue', 'numberOfUsers'] },
    },
    numberOfUsers: { label: 'Number of Users', type: 'number', editable: true },
    currentSolution: { label: 'Current Solution', type: 'text', editable: true },
    reasonForChange: { label: 'Reason for Change', type: 'textarea', editable: true },

    // Source & Campaign
    referredBy: { label: 'Referred By', type: 'text', editable: true },
    campaignName: { label: 'Campaign Name', type: 'text', editable: true },
    campaignType: {
      label: 'Campaign Type',
      type: 'select',
      editable: true,
      options: ['Email', 'Paid Ads', 'Event', 'Webinar', 'Social Media', 'Referral'],
    },
    utmSource: { label: 'UTM Source', type: 'text', editable: false },
    utmMedium: { label: 'UTM Medium', type: 'text', editable: false },
    utmCampaign: { label: 'UTM Campaign', type: 'text', editable: false },
    landingPage: { label: 'Landing Page', type: 'url', editable: false },
    emailsOpened: { label: 'Emails Opened', type: 'number', editable: false },
    linksClicked: { label: 'Links Clicked', type: 'number', editable: false },
    pagesVisited: { label: 'Pages Visited', type: 'number', editable: false },
    formFillDate: { label: 'Form Fill Date', type: 'datetime', editable: false },
    firstTouchDate: { label: 'First Touch Date', type: 'datetime', editable: false },
    lastTouchDate: { label: 'Last Touch Date', type: 'datetime', editable: false },

    // Address
    street: { label: 'Street', type: 'text', editable: true },
    city: { label: 'City', type: 'text', editable: true },
    state: { label: 'State', type: 'text', editable: true },
    country: {
      label: 'Country',
      type: 'select',
      editable: true,
      options: ['India', 'USA', 'UK', 'Singapore', 'UAE'],
    },
    postalCode: { label: 'Postal Code', type: 'text', editable: true },

    // Social
    linkedIn: { label: 'LinkedIn', type: 'url', editable: true },
    twitter: { label: 'Twitter / X', type: 'text', editable: true },
    skype: { label: 'Skype', type: 'text', editable: true },

    // Follow-up
    nextFollowUpDate: { label: 'Next Follow-up Date', type: 'datetime', editable: true },
    nextFollowUpType: {
      label: 'Next Follow-up Type',
      type: 'select',
      editable: true,
      options: ['Call', 'Email', 'Meeting', 'WhatsApp'],
    },
    followUpNote: { label: 'Follow-up Note', type: 'textarea', editable: true },
    callbackScheduled: { label: 'Callback Scheduled', type: 'datetime', editable: true },
    assignedTeleCaller: { label: 'Assigned Tele Caller', type: 'relate', editable: true, relateModule: 'contacts', relateLabelField: 'firstName' },
    nurtureStage: {
      label: 'Nurture Stage',
      type: 'select',
      editable: true,
      options: ['Awareness', 'Interest', 'Consideration', 'Intent', 'Evaluation'],
    },
    nurtureSequence: { label: 'Nurture Sequence', type: 'text', editable: true },
    sequenceStep: { label: 'Sequence Step', type: 'number', editable: false },
    droppedFromSequence: { label: 'Dropped from Sequence', type: 'select', editable: false, options: ['Yes', 'No'] },

    // Conversion
    isConverted: { label: 'Converted', type: 'select', editable: false, options: ['Yes', 'No'] },
    convertedDate: { label: 'Converted Date', type: 'date', editable: false },
    convertedTo: { label: 'Converted To', type: 'text', editable: false },
    convertedAccount: { label: 'Converted Account', type: 'relate', editable: false, relateModule: 'accounts', relateLabelField: 'name' },
    convertedContact: { label: 'Converted Contact', type: 'relate', editable: false, relateModule: 'contacts', relateLabelField: 'firstName' },
    convertedDeal: { label: 'Converted Deal', type: 'relate', editable: false, relateModule: 'opportunities', relateLabelField: 'name' },
    conversionOwner: { label: 'Conversion Owner', type: 'relate', editable: false, relateModule: 'contacts', relateLabelField: 'firstName' },
    disqualifiedReason: {
      label: 'Disqualified Reason',
      type: 'select',
      editable: true,
      options: ['Not a fit', 'No budget', 'No authority', 'Bad timing', 'Duplicate', 'Other'],
    },
    disqualifiedDate: { label: 'Disqualified Date', type: 'date', editable: false },
    disqualifiedBy: { label: 'Disqualified By', type: 'relate', editable: false, relateModule: 'contacts', relateLabelField: 'firstName' },
  },
}
