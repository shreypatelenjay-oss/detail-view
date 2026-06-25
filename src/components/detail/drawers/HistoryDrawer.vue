<script setup>
import { ref, computed, watch } from 'vue'
import DrawerShell from './DrawerShell.vue'

defineProps({
  open: { type: Boolean, default: false },
  record: { type: Object, required: true },
})

const emit = defineEmits(['close', 'edit', 'unlink', 'select', 'create', 'compose'])

// ── Sub-tabs ──────────────────────────────────────────────────────────────
const SUB_TABS = [
  { key: 'activities',       label: 'Activities',       icon: 'pi-list' },
  { key: 'approve_requests', label: 'Approve Requests', icon: 'pi-check-square' },
  { key: 'call',             label: 'Call',             icon: 'pi-phone' },
  { key: 'calendar',        label: 'Calendar',         icon: 'pi-calendar' },
  { key: 'message',         label: 'Message',          icon: 'pi-comments' },
  { key: 'email',           label: 'Email',            icon: 'pi-envelope' },
  { key: 'checklist',       label: 'Checklist',        icon: 'pi-check-circle' },
  { key: 'whatsapp',        label: 'WhatsApp',         icon: 'pi-whatsapp' },
]

const activeTab = ref('activities')

// ── Mock data per tab ─────────────────────────────────────────────────────

const MOCK = {
  activities: [
    { id: 1,  subject: 'Follow up on proposal',      relatedTo: 'Deal #1042',    accountName: 'Brightwave',  flexRelatedRecord: '—',          taskPurpose: 'Sales',      taskType: 'Task',    latestComment: 'Sent revised pricing doc',    status: 'Pending',    duration: '30 min', startDate: '14/06/2026', endDate: '14/06/2026', totalCost: '—',      assignedTo: 'Priya Nair',     createdAt: '14/06/2026 09:00 AM', updatedAt: '14/06/2026 09:30 AM' },
    { id: 2,  subject: 'Discovery call',             relatedTo: 'Contact: Rahul', accountName: 'Brightwave', flexRelatedRecord: '—',          taskPurpose: 'Presales',   taskType: 'Call',    latestComment: 'Requirements discussed',      status: 'Completed',  duration: '18 min', startDate: '13/06/2026', endDate: '13/06/2026', totalCost: '—',      assignedTo: 'Arjun Rao',      createdAt: '13/06/2026 10:00 AM', updatedAt: '13/06/2026 10:30 AM' },
    { id: 3,  subject: 'Sent intro deck',            relatedTo: 'Deal #1042',    accountName: 'Brightwave',  flexRelatedRecord: '—',          taskPurpose: 'Marketing',  taskType: 'Email',   latestComment: 'Product overview sent',       status: 'Completed',  duration: '—',      startDate: '12/06/2026', endDate: '12/06/2026', totalCost: '—',      assignedTo: 'Megha Shah',     createdAt: '12/06/2026 11:00 AM', updatedAt: '12/06/2026 11:15 AM' },
    { id: 4,  subject: 'Kick-off meeting',           relatedTo: 'Project #201',  accountName: 'Brightwave',  flexRelatedRecord: 'Sprint 1',   taskPurpose: 'Delivery',   taskType: 'Meeting', latestComment: 'Aligned on project scope',    status: 'Completed',  duration: '1 hr',   startDate: '11/06/2026', endDate: '11/06/2026', totalCost: '₹5,000', assignedTo: 'Karan Malhotra', createdAt: '11/06/2026 09:00 AM', updatedAt: '11/06/2026 10:00 AM' },
    { id: 5,  subject: 'Prepare contract draft',     relatedTo: 'Deal #1042',    accountName: 'Brightwave',  flexRelatedRecord: '—',          taskPurpose: 'Legal',      taskType: 'Task',    latestComment: 'Legal review required',       status: 'Pending',    duration: '45 min', startDate: '10/06/2026', endDate: '11/06/2026', totalCost: '—',      assignedTo: 'Priya Nair',     createdAt: '10/06/2026 08:00 AM', updatedAt: '10/06/2026 09:00 AM' },
    { id: 6,  subject: 'Client preference noted',    relatedTo: 'Contact: Anita', accountName: 'Brightwave', flexRelatedRecord: '—',          taskPurpose: 'Support',    taskType: 'Note',    latestComment: 'Prefers email over calls',    status: 'Completed',  duration: '—',      startDate: '09/06/2026', endDate: '09/06/2026', totalCost: '—',      assignedTo: 'Arjun Rao',      createdAt: '09/06/2026 02:00 PM', updatedAt: '09/06/2026 02:05 PM' },
    { id: 7,  subject: 'Product demo walkthrough',   relatedTo: 'Deal #1042',    accountName: 'Brightwave',  flexRelatedRecord: '—',          taskPurpose: 'Presales',   taskType: 'Call',    latestComment: 'Live dashboard walkthrough',  status: 'Completed',  duration: '42 min', startDate: '08/06/2026', endDate: '08/06/2026', totalCost: '—',      assignedTo: 'Megha Shah',     createdAt: '08/06/2026 03:00 PM', updatedAt: '08/06/2026 03:45 PM' },
    { id: 8,  subject: 'Pricing confirmation',       relatedTo: 'Deal #1042',    accountName: 'Brightwave',  flexRelatedRecord: '—',          taskPurpose: 'Sales',      taskType: 'Email',   latestComment: 'Final pricing for approval',  status: 'Completed',  duration: '—',      startDate: '07/06/2026', endDate: '07/06/2026', totalCost: '—',      assignedTo: 'Karan Malhotra', createdAt: '07/06/2026 01:00 PM', updatedAt: '07/06/2026 01:10 PM' },
    { id: 9,  subject: 'Update CRM records',         relatedTo: 'Account #88',   accountName: 'Brightwave',  flexRelatedRecord: '—',          taskPurpose: 'Admin',      taskType: 'Task',    latestComment: 'Sync data from spreadsheet',  status: 'Pending',    duration: '20 min', startDate: '06/06/2026', endDate: '06/06/2026', totalCost: '—',      assignedTo: 'Priya Nair',     createdAt: '06/06/2026 10:00 AM', updatedAt: '06/06/2026 10:20 AM' },
    { id: 10, subject: 'Stakeholder review',         relatedTo: 'Project #201',  accountName: 'Brightwave',  flexRelatedRecord: 'Sprint 2',   taskPurpose: 'Delivery',   taskType: 'Meeting', latestComment: 'ROI analysis presented',      status: 'Completed',  duration: '1.5 hr', startDate: '05/06/2026', endDate: '05/06/2026', totalCost: '₹7,500', assignedTo: 'Arjun Rao',      createdAt: '05/06/2026 09:00 AM', updatedAt: '05/06/2026 10:30 AM' },
    { id: 11, subject: 'Budget clarification',       relatedTo: 'Deal #1042',    accountName: 'Brightwave',  flexRelatedRecord: '—',          taskPurpose: 'Finance',    taskType: 'Note',    latestComment: 'Budget: ₹5–8L confirmed',     status: 'Completed',  duration: '—',      startDate: '04/06/2026', endDate: '04/06/2026', totalCost: '—',      assignedTo: 'Megha Shah',     createdAt: '04/06/2026 11:00 AM', updatedAt: '04/06/2026 11:05 AM' },
    { id: 12, subject: 'Technical evaluation call',  relatedTo: 'Contact: Dev',  accountName: 'Brightwave',  flexRelatedRecord: '—',          taskPurpose: 'Presales',   taskType: 'Call',    latestComment: 'API integration discussed',   status: 'Completed',  duration: '55 min', startDate: '03/06/2026', endDate: '03/06/2026', totalCost: '—',      assignedTo: 'Karan Malhotra', createdAt: '03/06/2026 02:00 PM', updatedAt: '03/06/2026 02:55 PM' },
  ],

  approve_requests: [
    { id: 1,  approvalProcessName: 'Discount Approval – 15%',       relatedTo: 'Deal #1042',    approverName: 'Raj Mehta',      currentApprovalStage: 'Manager Review',   totalStages: 3, individualApproval: 'Pending',  createdBy: 'Priya Nair',     updatedBy: '—',           approvalSeeker: 'Priya Nair' },
    { id: 2,  approvalProcessName: 'Contract Extension – 3 months', relatedTo: 'Account #88',   approverName: 'Sunita Desai',   currentApprovalStage: 'Approved',         totalStages: 2, individualApproval: 'Approved', createdBy: 'Arjun Rao',      updatedBy: 'Sunita Desai', approvalSeeker: 'Arjun Rao' },
    { id: 3,  approvalProcessName: 'Refund – ₹25,000',             relatedTo: 'Invoice #045',  approverName: 'Raj Mehta',      currentApprovalStage: 'Rejected',         totalStages: 2, individualApproval: 'Rejected', createdBy: 'Megha Shah',     updatedBy: 'Raj Mehta',    approvalSeeker: 'Megha Shah' },
    { id: 4,  approvalProcessName: 'Scope Change – Phase 2',        relatedTo: 'Project #201',  approverName: 'Sunita Desai',   currentApprovalStage: 'Approved',         totalStages: 3, individualApproval: 'Approved', createdBy: 'Karan Malhotra', updatedBy: 'Sunita Desai', approvalSeeker: 'Karan Malhotra' },
    { id: 5,  approvalProcessName: 'Credit Limit Increase',         relatedTo: 'Account #88',   approverName: 'Raj Mehta',      currentApprovalStage: 'Director Review',  totalStages: 3, individualApproval: 'Pending',  createdBy: 'Priya Nair',     updatedBy: '—',           approvalSeeker: 'Priya Nair' },
    { id: 6,  approvalProcessName: 'Custom SLA Agreement',          relatedTo: 'Deal #1042',    approverName: 'Sunita Desai',   currentApprovalStage: 'Approved',         totalStages: 2, individualApproval: 'Approved', createdBy: 'Arjun Rao',      updatedBy: 'Sunita Desai', approvalSeeker: 'Arjun Rao' },
    { id: 7,  approvalProcessName: 'Free Trial Extension – 30d',    relatedTo: 'Account #88',   approverName: 'Raj Mehta',      currentApprovalStage: 'Approved',         totalStages: 1, individualApproval: 'Approved', createdBy: 'Megha Shah',     updatedBy: 'Raj Mehta',    approvalSeeker: 'Megha Shah' },
    { id: 8,  approvalProcessName: 'Early Payment Discount',        relatedTo: 'Invoice #045',  approverName: 'Sunita Desai',   currentApprovalStage: 'Finance Review',   totalStages: 2, individualApproval: 'Pending',  createdBy: 'Karan Malhotra', updatedBy: '—',           approvalSeeker: 'Karan Malhotra' },
    { id: 9,  approvalProcessName: 'Priority Support Upgrade',      relatedTo: 'Account #88',   approverName: 'Raj Mehta',      currentApprovalStage: 'Approved',         totalStages: 2, individualApproval: 'Approved', createdBy: 'Priya Nair',     updatedBy: 'Raj Mehta',    approvalSeeker: 'Priya Nair' },
    { id: 10, approvalProcessName: 'Additional User Licences ×5',   relatedTo: 'Deal #1042',    approverName: 'Sunita Desai',   currentApprovalStage: 'Rejected',         totalStages: 2, individualApproval: 'Rejected', createdBy: 'Arjun Rao',      updatedBy: 'Sunita Desai', approvalSeeker: 'Arjun Rao' },
    { id: 11, approvalProcessName: 'Waive Setup Fee',               relatedTo: 'Invoice #045',  approverName: 'Raj Mehta',      currentApprovalStage: 'Approved',         totalStages: 1, individualApproval: 'Approved', createdBy: 'Megha Shah',     updatedBy: 'Raj Mehta',    approvalSeeker: 'Megha Shah' },
    { id: 12, approvalProcessName: 'Partner Tier Upgrade',          relatedTo: 'Account #88',   approverName: 'Sunita Desai',   currentApprovalStage: 'Manager Review',   totalStages: 3, individualApproval: 'Pending',  createdBy: 'Karan Malhotra', updatedBy: '—',           approvalSeeker: 'Karan Malhotra' },
  ],

  call: [
    { id: 1,  subject: 'Initial Discovery',         totalDuration: '18 min', sourceNumber: '+91 98765 43210', relatedTo: 'Deal #1042',     callType: 'Sales',    direction: 'Outbound', callStatus: 'Completed',  startDate: '14/06/2026 10:30 AM', endDate: '14/06/2026 10:48 AM', duration: '18 min', assignedTo: 'Priya Nair',     createdAt: '14/06/2026 10:29 AM', updatedAt: '14/06/2026 10:50 AM' },
    { id: 2,  subject: 'Product Demo',              totalDuration: '42 min', sourceNumber: '+91 98765 43210', relatedTo: 'Deal #1042',     callType: 'Presales', direction: 'Outbound', callStatus: 'Completed',  startDate: '12/06/2026 03:00 PM', endDate: '12/06/2026 03:42 PM', duration: '42 min', assignedTo: 'Arjun Rao',      createdAt: '12/06/2026 02:58 PM', updatedAt: '12/06/2026 03:45 PM' },
    { id: 3,  subject: 'Pricing Discussion',        totalDuration: '25 min', sourceNumber: '+91 98765 11111', relatedTo: 'Contact: Rahul', callType: 'Sales',    direction: 'Inbound',  callStatus: 'Completed',  startDate: '10/06/2026 11:15 AM', endDate: '10/06/2026 11:40 AM', duration: '25 min', assignedTo: 'Megha Shah',     createdAt: '10/06/2026 11:14 AM', updatedAt: '10/06/2026 11:42 AM' },
    { id: 4,  subject: 'Technical Q&A',             totalDuration: '55 min', sourceNumber: '+91 98765 43210', relatedTo: 'Project #201',   callType: 'Support',  direction: 'Outbound', callStatus: 'Completed',  startDate: '08/06/2026 02:00 PM', endDate: '08/06/2026 02:55 PM', duration: '55 min', assignedTo: 'Karan Malhotra', createdAt: '08/06/2026 01:58 PM', updatedAt: '08/06/2026 03:00 PM' },
    { id: 5,  subject: 'Contract Walkthrough',      totalDuration: '30 min', sourceNumber: '+91 98765 43210', relatedTo: 'Deal #1042',     callType: 'Sales',    direction: 'Outbound', callStatus: 'Completed',  startDate: '06/06/2026 04:30 PM', endDate: '06/06/2026 05:00 PM', duration: '30 min', assignedTo: 'Priya Nair',     createdAt: '06/06/2026 04:28 PM', updatedAt: '06/06/2026 05:02 PM' },
    { id: 6,  subject: 'Escalation – SLA Breach',  totalDuration: '12 min', sourceNumber: '+91 98765 11111', relatedTo: 'Ticket #1042',   callType: 'Support',  direction: 'Inbound',  callStatus: 'Completed',  startDate: '04/06/2026 09:00 AM', endDate: '04/06/2026 09:12 AM', duration: '12 min', assignedTo: 'Arjun Rao',      createdAt: '04/06/2026 08:58 AM', updatedAt: '04/06/2026 09:15 AM' },
    { id: 7,  subject: 'Renewal Discussion',        totalDuration: '22 min', sourceNumber: '+91 98765 43210', relatedTo: 'Account #88',    callType: 'Sales',    direction: 'Outbound', callStatus: 'No Answer',  startDate: '02/06/2026 01:00 PM', endDate: '02/06/2026 01:22 PM', duration: '22 min', assignedTo: 'Megha Shah',     createdAt: '02/06/2026 12:58 PM', updatedAt: '02/06/2026 01:25 PM' },
    { id: 8,  subject: 'Follow-up – Proposal',      totalDuration: '—',      sourceNumber: '+91 98765 43210', relatedTo: 'Deal #1042',     callType: 'Sales',    direction: 'Outbound', callStatus: 'No Answer',  startDate: '31/05/2026 10:00 AM', endDate: '—',                   duration: '—',      assignedTo: 'Karan Malhotra', createdAt: '31/05/2026 09:58 AM', updatedAt: '31/05/2026 10:05 AM' },
    { id: 9,  subject: 'Onboarding Kickoff',        totalDuration: '60 min', sourceNumber: '+91 98765 43210', relatedTo: 'Project #201',   callType: 'Delivery', direction: 'Outbound', callStatus: 'Completed',  startDate: '29/05/2026 11:00 AM', endDate: '29/05/2026 12:00 PM', duration: '60 min', assignedTo: 'Priya Nair',     createdAt: '29/05/2026 10:58 AM', updatedAt: '29/05/2026 12:05 PM' },
    { id: 10, subject: 'Support Ticket Review',     totalDuration: '8 min',  sourceNumber: '+91 98765 11111', relatedTo: 'Ticket #1050',   callType: 'Support',  direction: 'Inbound',  callStatus: 'Completed',  startDate: '27/05/2026 03:45 PM', endDate: '27/05/2026 03:53 PM', duration: '8 min',  assignedTo: 'Arjun Rao',      createdAt: '27/05/2026 03:44 PM', updatedAt: '27/05/2026 03:55 PM' },
    { id: 11, subject: 'Quarterly Business Review', totalDuration: '48 min', sourceNumber: '+91 98765 43210', relatedTo: 'Account #88',    callType: 'Sales',    direction: 'Outbound', callStatus: 'Completed',  startDate: '25/05/2026 02:00 PM', endDate: '25/05/2026 02:48 PM', duration: '48 min', assignedTo: 'Megha Shah',     createdAt: '25/05/2026 01:58 PM', updatedAt: '25/05/2026 02:50 PM' },
    { id: 12, subject: 'Upsell Conversation',       totalDuration: '15 min', sourceNumber: '+91 98765 43210', relatedTo: 'Deal #1055',     callType: 'Sales',    direction: 'Outbound', callStatus: 'Completed',  startDate: '23/05/2026 05:00 PM', endDate: '23/05/2026 05:15 PM', duration: '15 min', assignedTo: 'Karan Malhotra', createdAt: '23/05/2026 04:58 PM', updatedAt: '23/05/2026 05:18 PM' },
  ],

  calendar: [
    { id: 1,  name: 'Client Kick-off',           meetingConfirmation: 'Confirmed', startDate: '20/06/2026 10:00 AM', endDate: '20/06/2026 11:00 AM', meetingUrl: 'meet.google.com/abc-123', parentType: 'Project',  location: 'Virtual',         hostEmail: 'priya@crm.io',  eventSource: 'Google Calendar', assignedTo: 'Priya Nair',     createdAt: '10/06/2026 09:00 AM', updatedAt: '10/06/2026 09:30 AM' },
    { id: 2,  name: 'Sprint Planning',            meetingConfirmation: 'Confirmed', startDate: '18/06/2026 09:30 AM', endDate: '18/06/2026 11:30 AM', meetingUrl: 'meet.google.com/def-456', parentType: 'Project',  location: 'Office – Conf A', hostEmail: 'arjun@crm.io',  eventSource: 'Internal',        assignedTo: 'Arjun Rao',      createdAt: '11/06/2026 09:00 AM', updatedAt: '11/06/2026 09:15 AM' },
    { id: 3,  name: 'Product Demo – Phase 2',    meetingConfirmation: 'Pending',   startDate: '17/06/2026 03:00 PM', endDate: '17/06/2026 03:45 PM', meetingUrl: 'zoom.us/j/9876543',      parentType: 'Deal',     location: 'Virtual',         hostEmail: 'megha@crm.io',  eventSource: 'Zoom',            assignedTo: 'Megha Shah',     createdAt: '12/06/2026 10:00 AM', updatedAt: '12/06/2026 10:10 AM' },
    { id: 4,  name: 'QBR – Q2 2026',             meetingConfirmation: 'Confirmed', startDate: '15/06/2026 11:00 AM', endDate: '15/06/2026 12:30 PM', meetingUrl: 'meet.google.com/ghi-789', parentType: 'Account',  location: 'Virtual',         hostEmail: 'priya@crm.io',  eventSource: 'Google Calendar', assignedTo: 'Priya Nair',     createdAt: '05/06/2026 08:00 AM', updatedAt: '05/06/2026 08:30 AM' },
    { id: 5,  name: 'Contract Sign-off',          meetingConfirmation: 'Confirmed', startDate: '14/06/2026 02:00 PM', endDate: '14/06/2026 02:30 PM', meetingUrl: '—',                      parentType: 'Deal',     location: 'Client Office',   hostEmail: 'karan@crm.io',  eventSource: 'Manual',          assignedTo: 'Karan Malhotra', createdAt: '07/06/2026 11:00 AM', updatedAt: '14/06/2026 02:45 PM' },
    { id: 6,  name: 'Stakeholder Alignment',      meetingConfirmation: 'Confirmed', startDate: '12/06/2026 04:00 PM', endDate: '12/06/2026 05:00 PM', meetingUrl: 'meet.google.com/jkl-012', parentType: 'Account',  location: 'Virtual',         hostEmail: 'arjun@crm.io',  eventSource: 'Google Calendar', assignedTo: 'Arjun Rao',      createdAt: '06/06/2026 09:00 AM', updatedAt: '12/06/2026 05:10 PM' },
    { id: 7,  name: 'Integration Workshop',       meetingConfirmation: 'Confirmed', startDate: '10/06/2026 10:00 AM', endDate: '10/06/2026 01:00 PM', meetingUrl: '—',                      parentType: 'Project',  location: 'Office – Lab',    hostEmail: 'megha@crm.io',  eventSource: 'Internal',        assignedTo: 'Megha Shah',     createdAt: '03/06/2026 08:00 AM', updatedAt: '10/06/2026 01:15 PM' },
    { id: 8,  name: 'Pricing Review Meeting',     meetingConfirmation: 'Confirmed', startDate: '08/06/2026 01:00 PM', endDate: '08/06/2026 02:00 PM', meetingUrl: '—',                      parentType: 'Deal',     location: 'Office – Conf B', hostEmail: 'priya@crm.io',  eventSource: 'Internal',        assignedTo: 'Priya Nair',     createdAt: '01/06/2026 10:00 AM', updatedAt: '08/06/2026 02:05 PM' },
    { id: 9,  name: 'Training Session – Admin',   meetingConfirmation: 'Confirmed', startDate: '06/06/2026 09:00 AM', endDate: '06/06/2026 11:00 AM', meetingUrl: 'zoom.us/j/1234567',      parentType: 'Account',  location: 'Virtual',         hostEmail: 'karan@crm.io',  eventSource: 'Zoom',            assignedTo: 'Karan Malhotra', createdAt: '30/05/2026 09:00 AM', updatedAt: '06/06/2026 11:10 AM' },
    { id: 10, name: 'Go-Live Planning',           meetingConfirmation: 'Confirmed', startDate: '04/06/2026 03:30 PM', endDate: '04/06/2026 04:15 PM', meetingUrl: 'meet.google.com/mno-345', parentType: 'Project',  location: 'Virtual',         hostEmail: 'arjun@crm.io',  eventSource: 'Google Calendar', assignedTo: 'Arjun Rao',      createdAt: '28/05/2026 08:00 AM', updatedAt: '04/06/2026 04:20 PM' },
    { id: 11, name: 'Security Review',            meetingConfirmation: 'Confirmed', startDate: '02/06/2026 11:30 AM', endDate: '02/06/2026 12:30 PM', meetingUrl: '—',                      parentType: 'Project',  location: 'Office – Conf A', hostEmail: 'arjun@crm.io',  eventSource: 'Internal',        assignedTo: 'Arjun Rao',      createdAt: '26/05/2026 09:00 AM', updatedAt: '02/06/2026 12:35 PM' },
    { id: 12, name: 'Budget Approval Meeting',    meetingConfirmation: 'Cancelled', startDate: '31/05/2026 02:00 PM', endDate: '31/05/2026 02:30 PM', meetingUrl: '—',                      parentType: 'Deal',     location: 'Office – Conf B', hostEmail: 'priya@crm.io',  eventSource: 'Internal',        assignedTo: 'Priya Nair',     createdAt: '24/05/2026 10:00 AM', updatedAt: '31/05/2026 01:00 PM' },
  ],

  message: [
    { id: 1,  name: 'Proposal ready for review',     sourceNumber: '+91 98765 43210', relatedTo: 'Deal #1042',     status: 'Sent',     direction: 'Outbound', assignedTo: 'Priya Nair',     createdAt: '14/06/2026 09:15 AM', updatedAt: '14/06/2026 09:20 AM' },
    { id: 2,  name: 'Re: Pricing clarification',     sourceNumber: '+91 98765 11111', relatedTo: 'Contact: Rahul', status: 'Received', direction: 'Inbound',  assignedTo: 'Arjun Rao',      createdAt: '13/06/2026 02:40 PM', updatedAt: '13/06/2026 02:45 PM' },
    { id: 3,  name: 'Contract amendment attached',   sourceNumber: '+91 98765 43210', relatedTo: 'Deal #1042',     status: 'Sent',     direction: 'Outbound', assignedTo: 'Karan Malhotra', createdAt: '12/06/2026 11:00 AM', updatedAt: '12/06/2026 11:05 AM' },
    { id: 4,  name: 'Meeting reschedule request',    sourceNumber: '+91 98765 22222', relatedTo: 'Contact: Anita', status: 'Received', direction: 'Inbound',  assignedTo: 'Megha Shah',     createdAt: '11/06/2026 04:20 PM', updatedAt: '11/06/2026 04:25 PM' },
    { id: 5,  name: 'Onboarding checklist shared',   sourceNumber: '+91 98765 43210', relatedTo: 'Project #201',   status: 'Sent',     direction: 'Outbound', assignedTo: 'Priya Nair',     createdAt: '10/06/2026 10:30 AM', updatedAt: '10/06/2026 10:35 AM' },
    { id: 6,  name: 'Urgent: SLA breach alert',      sourceNumber: 'System',          relatedTo: 'Ticket #1042',   status: 'Received', direction: 'Inbound',  assignedTo: 'Arjun Rao',      createdAt: '09/06/2026 08:55 AM', updatedAt: '09/06/2026 09:00 AM' },
    { id: 7,  name: 'Invoice #INV-2026-045',         sourceNumber: '+91 98765 43210', relatedTo: 'Invoice #045',   status: 'Sent',     direction: 'Outbound', assignedTo: 'Karan Malhotra', createdAt: '08/06/2026 03:00 PM', updatedAt: '08/06/2026 03:05 PM' },
    { id: 8,  name: 'Feature request follow-up',     sourceNumber: '+91 98765 11111', relatedTo: 'Contact: Rahul', status: 'Received', direction: 'Inbound',  assignedTo: 'Megha Shah',     createdAt: '07/06/2026 12:10 PM', updatedAt: '07/06/2026 12:15 PM' },
    { id: 9,  name: 'Internal note: key contact',    sourceNumber: '+91 98765 43210', relatedTo: 'Account #88',    status: 'Sent',     direction: 'Outbound', assignedTo: 'Priya Nair',     createdAt: '06/06/2026 09:00 AM', updatedAt: '06/06/2026 09:05 AM' },
    { id: 10, name: 'Demo recording link',           sourceNumber: '+91 98765 43210', relatedTo: 'Deal #1042',     status: 'Sent',     direction: 'Outbound', assignedTo: 'Arjun Rao',      createdAt: '05/06/2026 05:30 PM', updatedAt: '05/06/2026 05:35 PM' },
  ],

  email: [
    { id: 1,  subject: 'Welcome to Brightwave CRM',         to: 'rahul@brightwave.io',   from: 'Priya Nair',     sendStatus: 'Delivered', composeType: 'New',     scheduleTime: '—',                  updatedAt: '14/06/2026 08:05 AM', updatedBy: 'System',         createdAt: '14/06/2026 08:00 AM', createdBy: 'Priya Nair' },
    { id: 2,  subject: 'Re: Proposal – Action Required',    to: 'priya@crm.io',          from: 'Rahul Verma',    sendStatus: 'Read',      composeType: 'Reply',   scheduleTime: '—',                  updatedAt: '13/06/2026 01:35 PM', updatedBy: 'System',         createdAt: '13/06/2026 01:30 PM', createdBy: 'Rahul Verma' },
    { id: 3,  subject: 'Invoice #INV-2026-045 Attached',    to: 'anita@brightwave.io',   from: 'Arjun Rao',      sendStatus: 'Delivered', composeType: 'New',     scheduleTime: '—',                  updatedAt: '12/06/2026 10:20 AM', updatedBy: 'System',         createdAt: '12/06/2026 10:15 AM', createdBy: 'Arjun Rao' },
    { id: 4,  subject: 'Contract – Final Version',          to: 'rahul@brightwave.io',   from: 'Karan Malhotra', sendStatus: 'Read',      composeType: 'New',     scheduleTime: '—',                  updatedAt: '11/06/2026 03:50 PM', updatedBy: 'System',         createdAt: '11/06/2026 03:45 PM', createdBy: 'Karan Malhotra' },
    { id: 5,  subject: 'Training Schedule Confirmation',    to: 'dev@brightwave.io',     from: 'Megha Shah',     sendStatus: 'Delivered', composeType: 'New',     scheduleTime: '—',                  updatedAt: '10/06/2026 09:05 AM', updatedBy: 'System',         createdAt: '10/06/2026 09:00 AM', createdBy: 'Megha Shah' },
    { id: 6,  subject: 'Reminder: Payment Due 20 Jun',      to: 'anita@brightwave.io',   from: 'System',         sendStatus: 'Delivered', composeType: 'Template',scheduleTime: '09/06/2026 07:00 AM', updatedAt: '09/06/2026 07:05 AM', updatedBy: 'System',         createdAt: '08/06/2026 06:00 PM', createdBy: 'System' },
    { id: 7,  subject: 'Re: SLA Concerns',                  to: 'arjun@crm.io',          from: 'Rahul Verma',    sendStatus: 'Bounced',   composeType: 'Reply',   scheduleTime: '—',                  updatedAt: '08/06/2026 02:25 PM', updatedBy: 'System',         createdAt: '08/06/2026 02:20 PM', createdBy: 'Rahul Verma' },
    { id: 8,  subject: 'Product Roadmap Q3 2026',           to: 'rahul@brightwave.io',   from: 'Priya Nair',     sendStatus: 'Read',      composeType: 'New',     scheduleTime: '—',                  updatedAt: '07/06/2026 11:05 AM', updatedBy: 'System',         createdAt: '07/06/2026 11:00 AM', createdBy: 'Priya Nair' },
    { id: 9,  subject: 'Case Study: Similar Client Win',    to: 'anita@brightwave.io',   from: 'Megha Shah',     sendStatus: 'Delivered', composeType: 'New',     scheduleTime: '—',                  updatedAt: '06/06/2026 04:05 PM', updatedBy: 'System',         createdAt: '06/06/2026 04:00 PM', createdBy: 'Megha Shah' },
    { id: 10, subject: 'Account Review – Scheduled',        to: 'rahul@brightwave.io',   from: 'Arjun Rao',      sendStatus: 'Read',      composeType: 'New',     scheduleTime: '—',                  updatedAt: '05/06/2026 10:35 AM', updatedBy: 'System',         createdAt: '05/06/2026 10:30 AM', createdBy: 'Arjun Rao' },
    { id: 11, subject: 'Updated Terms & Conditions',        to: 'anita@brightwave.io',   from: 'System',         sendStatus: 'Delivered', composeType: 'Template',scheduleTime: '04/06/2026 08:00 AM', updatedAt: '04/06/2026 08:05 AM', updatedBy: 'System',         createdAt: '03/06/2026 05:00 PM', createdBy: 'System' },
    { id: 12, subject: 'Re: Feature Request #412',          to: 'karan@crm.io',          from: 'Rahul Verma',    sendStatus: 'Read',      composeType: 'Reply',   scheduleTime: '—',                  updatedAt: '03/06/2026 12:05 PM', updatedBy: 'System',         createdAt: '03/06/2026 12:00 PM', createdBy: 'Rahul Verma' },
  ],

  checklist: [
    { id: 1,  name: 'Send signed NDA',              campaignName: 'Onboarding Q2', status: 'Pending',   phone: '+91 98765 43210', type: 'Document',  email: 'rahul@brightwave.io',  sendingDate: '16/06/2026', assignedTo: 'Priya Nair' },
    { id: 2,  name: 'Complete KYC verification',    campaignName: 'Onboarding Q2', status: 'Pending',   phone: '+91 98765 43210', type: 'Compliance',email: 'anita@brightwave.io',  sendingDate: '17/06/2026', assignedTo: 'Arjun Rao' },
    { id: 3,  name: 'Upload product catalogue',     campaignName: 'Product Launch',status: 'Done',      phone: '—',               type: 'Content',   email: 'megha@crm.io',         sendingDate: '15/06/2026', assignedTo: 'Megha Shah' },
    { id: 4,  name: 'Confirm billing address',      campaignName: 'Onboarding Q2', status: 'Done',      phone: '+91 98765 43210', type: 'Admin',     email: 'anita@brightwave.io',  sendingDate: '14/06/2026', assignedTo: 'Karan Malhotra' },
    { id: 5,  name: 'Share integration guide',      campaignName: 'Tech Rollout',  status: 'Pending',   phone: '+91 98765 43210', type: 'Document',  email: 'dev@brightwave.io',    sendingDate: '18/06/2026', assignedTo: 'Priya Nair' },
    { id: 6,  name: 'Schedule training session',    campaignName: 'Onboarding Q2', status: 'Pending',   phone: '+91 98765 43210', type: 'Training',  email: 'anita@brightwave.io',  sendingDate: '20/06/2026', assignedTo: 'Arjun Rao' },
    { id: 7,  name: 'Collect payment – Advance',    campaignName: 'Finance',       status: 'Done',      phone: '+91 98765 43210', type: 'Payment',   email: 'rahul@brightwave.io',  sendingDate: '13/06/2026', assignedTo: 'Megha Shah' },
    { id: 8,  name: 'Map user roles in system',     campaignName: 'Tech Rollout',  status: 'Pending',   phone: '—',               type: 'Admin',     email: 'dev@brightwave.io',    sendingDate: '19/06/2026', assignedTo: 'Karan Malhotra' },
    { id: 9,  name: 'Conduct UAT sign-off',         campaignName: 'Tech Rollout',  status: 'Pending',   phone: '+91 98765 43210', type: 'Testing',   email: 'dev@brightwave.io',    sendingDate: '22/06/2026', assignedTo: 'Priya Nair' },
    { id: 10, name: 'Create support ticket queue',  campaignName: 'Tech Rollout',  status: 'Pending',   phone: '—',               type: 'Support',   email: 'arjun@crm.io',         sendingDate: '21/06/2026', assignedTo: 'Arjun Rao' },
    { id: 11, name: 'Document go-live checklist',   campaignName: 'Product Launch',status: 'Done',      phone: '—',               type: 'Document',  email: 'megha@crm.io',         sendingDate: '12/06/2026', assignedTo: 'Megha Shah' },
    { id: 12, name: 'Send post-launch survey',      campaignName: 'Product Launch',status: 'Pending',   phone: '+91 98765 43210', type: 'Survey',    email: 'rahul@brightwave.io',  sendingDate: '25/06/2026', assignedTo: 'Karan Malhotra' },
  ],

  whatsapp: [
    { id: 1,  name: 'Proposal ready for review',   description: 'Hi! Just sent over the proposal. Let me know your thoughts',   status: 'Delivered', inReply: '—',                      sendingDate: '14/06/2026 10:05 AM', whatsappNumber: '+91 98765 11111', assignedTo: 'Priya Nair' },
    { id: 2,  name: 'Re: Proposal review',         description: 'Sure, will check and revert by EOD.',                          status: 'Read',      inReply: 'Proposal ready for review', sendingDate: '13/06/2026 03:22 PM', whatsappNumber: '+91 98765 22222', assignedTo: 'Arjun Rao' },
    { id: 3,  name: 'Reschedule request',          description: 'Can we reschedule the call to 4 PM?',                          status: 'Read',      inReply: '—',                      sendingDate: '12/06/2026 11:48 AM', whatsappNumber: '+91 98765 11111', assignedTo: 'Megha Shah' },
    { id: 4,  name: 'API credentials shared',      description: 'API credentials shared on email. Please integrate by Friday.', status: 'Delivered', inReply: '—',                      sendingDate: '11/06/2026 09:30 AM', whatsappNumber: '+91 98765 33333', assignedTo: 'Karan Malhotra' },
    { id: 5,  name: 'Invoice processed',           description: 'Invoice processed. Confirmation will be sent shortly.',         status: 'Read',      inReply: '—',                      sendingDate: '10/06/2026 02:15 PM', whatsappNumber: '+91 98765 22222', assignedTo: 'Priya Nair' },
    { id: 6,  name: 'Contract sign-off reminder',  description: 'Quick reminder: contract sign-off is due by COB today.',        status: 'Delivered', inReply: '—',                      sendingDate: '09/06/2026 08:00 AM', whatsappNumber: '+91 98765 11111', assignedTo: 'Arjun Rao' },
    { id: 7,  name: 'Integration guide shared',    description: 'Integration guide PDF attached above',                          status: 'Read',      inReply: 'API credentials shared', sendingDate: '08/06/2026 04:50 PM', whatsappNumber: '+91 98765 33333', assignedTo: 'Megha Shah' },
    { id: 8,  name: 'Demo arrangement offer',      description: 'Happy to arrange a demo for your team! What time works?',       status: 'Delivered', inReply: '—',                      sendingDate: '07/06/2026 01:00 PM', whatsappNumber: '+91 98765 22222', assignedTo: 'Karan Malhotra' },
    { id: 9,  name: 'Revised quote sending',       description: 'Sending over the revised quote now.',                           status: 'Read',      inReply: '—',                      sendingDate: '06/06/2026 10:45 AM', whatsappNumber: '+91 98765 11111', assignedTo: 'Priya Nair' },
    { id: 10, name: 'UAT credentials ready',       description: 'UAT credentials are ready. Please test by 18 Jun.',             status: 'Delivered', inReply: '—',                      sendingDate: '05/06/2026 03:30 PM', whatsappNumber: '+91 98765 33333', assignedTo: 'Arjun Rao' },
    { id: 11, name: 'Training confirmation',       description: 'Training is confirmed for 20 Jun at 9 AM. Details on email.',   status: 'Read',      inReply: '—',                      sendingDate: '04/06/2026 12:00 PM', whatsappNumber: '+91 98765 22222', assignedTo: 'Megha Shah' },
    { id: 12, name: 'Go-live on track',            description: 'All done! Go-live is on track',                                 status: 'Read',      inReply: '—',                      sendingDate: '03/06/2026 05:00 PM', whatsappNumber: '+91 98765 11111', assignedTo: 'Karan Malhotra' },
  ],
}

// ── Columns per tab ───────────────────────────────────────────────────────
const COLUMNS = {
  activities:       ['options', 'subject', 'relatedTo', 'accountName', 'flexRelatedRecord', 'taskPurpose', 'taskType', 'latestComment', 'status', 'duration', 'startDate', 'endDate', 'totalCost', 'assignedTo', 'createdAt', 'updatedAt'],
  approve_requests: ['options', 'approvalProcessName', 'relatedTo', 'approverName', 'currentApprovalStage', 'totalStages', 'individualApproval', 'createdBy', 'updatedBy', 'approvalSeeker'],
  call:             ['options', 'subject', 'totalDuration', 'sourceNumber', 'relatedTo', 'callType', 'direction', 'callStatus', 'startDate', 'endDate', 'duration', 'assignedTo', 'createdAt', 'updatedAt'],
  calendar:         ['options', 'name', 'meetingConfirmation', 'startDate', 'endDate', 'meetingUrl', 'parentType', 'location', 'hostEmail', 'eventSource', 'assignedTo', 'createdAt', 'updatedAt'],
  message:          ['options', 'name', 'sourceNumber', 'relatedTo', 'status', 'direction', 'assignedTo', 'createdAt', 'updatedAt'],
  email:            ['options', 'subject', 'to', 'from', 'sendStatus', 'composeType', 'scheduleTime', 'updatedAt', 'updatedBy', 'createdAt', 'createdBy'],
  checklist:        ['options', 'name', 'campaignName', 'status', 'phone', 'type', 'email', 'sendingDate', 'assignedTo'],
  whatsapp:         ['options', 'name', 'description', 'status', 'inReply', 'sendingDate', 'whatsappNumber', 'assignedTo'],
}

const COL_LABELS = {
  options: 'Options',
  subject: 'Subject', relatedTo: 'Related To', accountName: 'Account Name',
  flexRelatedRecord: 'Flex Related Record', taskPurpose: 'Purpose', taskType: 'Task Type',
  latestComment: 'Latest Comment', status: 'Status', duration: 'Duration',
  startDate: 'Start Date', endDate: 'End Date', totalCost: 'Total Cost',
  assignedTo: 'Assigned To', createdAt: 'Created At', updatedAt: 'Updated At',
  approvalProcessName: 'Approval Process Name', approverName: 'Approver Name',
  currentApprovalStage: 'Current Approval Stage', totalStages: 'Total Stages',
  individualApproval: 'Individual Approval', createdBy: 'Created By', updatedBy: 'Updated By',
  approvalSeeker: 'Approval Seeker',
  totalDuration: 'Total Duration', sourceNumber: 'Source Number', callType: 'Call Type',
  direction: 'Direction', callStatus: 'Call Status',
  name: 'Name', meetingConfirmation: 'Meeting Confirmation', meetingUrl: 'Meeting URL',
  parentType: 'Parent Type', location: 'Location', hostEmail: 'Host Email',
  eventSource: 'Event Source',
  to: 'To', from: 'From', sendStatus: 'Send Status', composeType: 'Compose Type',
  scheduleTime: 'Schedule Time',
  campaignName: 'Campaign Name', phone: 'Phone', type: 'Type', email: 'Email',
  sendingDate: 'Sending Date',
  description: 'Description', inReply: 'In Reply', whatsappNumber: 'Whatsapp Number',
}

// ── Search + pagination ───────────────────────────────────────────────────
const search = ref('')
const pageSize = ref(10)
const page = ref(1)
const PAGE_SIZE_OPTIONS = [5, 10, 25, 50]

watch([activeTab, search, pageSize], () => { page.value = 1 })

const rows = computed(() => MOCK[activeTab.value] ?? [])

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return rows.value
  return rows.value.filter((row) =>
    Object.values(row).some((v) => String(v ?? '').toLowerCase().includes(q))
  )
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize.value)))
const paged = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return filtered.value.slice(start, start + pageSize.value)
})
const rangeStart = computed(() => filtered.value.length ? (page.value - 1) * pageSize.value + 1 : 0)
const rangeEnd = computed(() => Math.min(page.value * pageSize.value, filtered.value.length))

const pageNumbers = computed(() => {
  const total = totalPages.value
  const max = 5
  if (total <= max) return Array.from({ length: total }, (_, i) => i + 1)
  let start = Math.max(1, page.value - 2)
  const end = Math.min(total, start + max - 1)
  start = Math.max(1, end - max + 1)
  return Array.from({ length: end - start + 1 }, (_, i) => start + i)
})

function goTo(p) { page.value = Math.min(Math.max(1, p), totalPages.value) }

const columns = computed(() => COLUMNS[activeTab.value] ?? [])

// ── Status badge colour map ───────────────────────────────────────────────
const STATUS_STYLE = {
  Pending:    { bg: '#fef9c3', color: '#854d0e' },
  Approved:   { bg: '#dcfce7', color: '#166534' },
  Rejected:   { bg: '#fee2e2', color: '#991b1b' },
  Completed:  { bg: '#dbeafe', color: '#1e40af' },
  Scheduled:  { bg: '#ede9fe', color: '#5b21b6' },
  Cancelled:  { bg: '#f1f5f9', color: '#475569' },
  Confirmed:  { bg: '#dcfce7', color: '#166534' },
  'No Answer':{ bg: '#ffedd5', color: '#9a3412' },
  Delivered:  { bg: '#dbeafe', color: '#1e40af' },
  Read:       { bg: '#dcfce7', color: '#166534' },
  Bounced:    { bg: '#fee2e2', color: '#991b1b' },
  Sent:       { bg: '#f0fdf4', color: '#15803d' },
  Received:   { bg: '#f5f3ff', color: '#6d28d9' },
  Done:       { bg: '#dcfce7', color: '#166534' },
}

const PRIORITY_STYLE = {
  High:   { bg: '#fee2e2', color: '#991b1b' },
  Medium: { bg: '#fef9c3', color: '#854d0e' },
  Low:    { bg: '#f1f5f9', color: '#475569' },
}

const TYPE_STYLE = {
  Task:    { bg: '#ecfdf5', color: '#047857' },
  Call:    { bg: '#dcfce7', color: '#15803d' },
  Email:   { bg: '#dbeafe', color: 'var(--crm-accent)' },
  Meeting: { bg: '#ede9fe', color: '#5b21b6' },
  Note:    { bg: '#f1f5f9', color: '#475569' },
}

function badgeStyle(col, val) {
  if (col === 'status' || col === 'callStatus' || col === 'sendStatus' || col === 'meetingConfirmation' || col === 'individualApproval')
    return STATUS_STYLE[val] ?? { bg: '#f1f5f9', color: '#475569' }
  if (col === 'priority')  return PRIORITY_STYLE[val] ?? { bg: '#f1f5f9', color: '#475569' }
  if (col === 'taskType' || col === 'type') return TYPE_STYLE[val] ?? { bg: '#f1f5f9', color: '#475569' }
  if (col === 'direction') return val === 'Inbound'
    ? { bg: '#dcfce7', color: '#15803d' }
    : { bg: '#dbeafe', color: 'var(--crm-accent)' }
  return null
}

const TRUNCATE_COLS = new Set([
  'subject', 'name', 'approvalProcessName', 'latestComment',
  'description', 'flexRelatedRecord', 'meetingUrl', 'relatedTo',
  'inReply', 'location',
])
</script>

<template>
  <DrawerShell :open="open" title="History" size="large" @close="$emit('close')">
    <!-- Header actions: select + create (activities) / compose (email) -->
    <template #header-actions>
      <template v-if="activeTab === 'activities'">
        <button
          class="hist-btn hist-btn-select"
          type="button"
          @click="emit('select', { tab: activeTab })"
        >
          Select
        </button>
        <button
          class="hist-btn hist-btn-create"
          type="button"
          @click="emit('create', { tab: activeTab })"
        >
          Create
        </button>
      </template>
      <button
        v-else-if="activeTab === 'email'"
        class="hist-btn hist-btn-compose"
        type="button"
        @click="emit('compose', { tab: activeTab })"
      >
        <i class="pi pi-pencil" />
        Compose
      </button>
    </template>

    <!-- Sub-tab bar -->
    <div class="hist-tabs">
      <button
        v-for="tab in SUB_TABS"
        :key="tab.key"
        class="hist-tab"
        :class="{ active: activeTab === tab.key }"
        @click="activeTab = tab.key"
      >
        <i :class="`pi ${tab.icon}`" />
        {{ tab.label }}
      </button>
    </div>

    <!-- Toolbar: page-size + search -->
    <div class="hist-toolbar">
      <label class="hist-pagesize">
        <span>Show</span>
        <select v-model.number="pageSize" class="hist-select">
          <option v-for="n in PAGE_SIZE_OPTIONS" :key="n" :value="n">{{ n }}</option>
        </select>
        <span>entries</span>
      </label>

      <div class="hist-toolbar-right">
        <label class="hist-search">
          <i class="pi pi-search hist-search-icon" />
          <input
            v-model="search"
            type="text"
            class="hist-search-input"
            placeholder="Search…"
            aria-label="Search table"
          />
        </label>
      </div>
    </div>

    <!-- Table -->
    <div class="hist-table-wrap">
      <table class="hist-table">
        <thead>
          <tr>
            <th
              v-for="col in columns"
              :key="col"
              :class="{ 'th-options': col === 'options' }"
            >{{ COL_LABELS[col] }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in paged" :key="row.id">
            <td
              v-for="col in columns"
              :key="col"
              :class="{
                'td-truncate': TRUNCATE_COLS.has(col),
                'td-options': col === 'options',
                'td-meta': ['createdAt','updatedAt','createdBy','updatedBy','scheduleTime'].includes(col),
              }"
            >
              <div v-if="col === 'options'" class="opts-actions">
                <button
                  class="opts-btn opts-edit"
                  type="button"
                  title="Edit"
                  aria-label="Edit"
                  @click.stop="emit('edit', { tab: activeTab, row })"
                >
                  <i class="pi pi-pencil" />
                </button>
                <button
                  class="opts-btn opts-unlink"
                  type="button"
                  title="Unlink"
                  aria-label="Unlink"
                  @click.stop="emit('unlink', { tab: activeTab, row })"
                >
                  <i class="pi pi-link" />
                </button>
              </div>
              <template v-else-if="badgeStyle(col, row[col])">
                <span class="badge" :style="{ backgroundColor: badgeStyle(col, row[col]).bg, color: badgeStyle(col, row[col]).color }">
                  {{ row[col] }}
                </span>
              </template>
              <template v-else>{{ row[col] ?? '—' }}</template>
            </td>
          </tr>
          <tr v-if="!paged.length">
            <td :colspan="columns.length" class="td-empty">
              {{ search ? 'No matching records found.' : 'No records available.' }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div class="hist-pagination">
      <span class="hist-range">
        {{ filtered.length ? `Showing ${rangeStart} to ${rangeEnd} of ${filtered.length} entries` : 'No entries' }}
      </span>
      <div class="hist-pager">
        <button class="pg-btn pg-edge" :disabled="page <= 1" @click="goTo(page - 1)">Previous</button>
        <button
          v-for="n in pageNumbers"
          :key="n"
          class="pg-btn pg-num"
          :class="{ active: n === page }"
          @click="goTo(n)"
        >{{ n }}</button>
        <button class="pg-btn pg-edge" :disabled="page >= totalPages" @click="goTo(page + 1)">Next</button>
      </div>
    </div>
  </DrawerShell>
</template>

<style scoped>
/* ── Sub-tabs ─────────────────────────────────────────────────────────── */
.hist-tabs {
  display: flex;
  gap: 0;
  overflow-x: auto;
  border-bottom: 1px solid #e5e7eb;
  margin: -20px -20px 16px;
  padding: 0 20px;
  scrollbar-width: none;
  flex-shrink: 0;
}
.hist-tabs::-webkit-scrollbar { display: none; }

.hist-tab {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.625rem 0.875rem;
  font-size: 0.8125rem;
  font-weight: 500;
  font-family: inherit;
  color: #64748b;
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  cursor: pointer;
  white-space: nowrap;
  transition: color 0.15s, border-color 0.15s;
  margin-bottom: -1px;
}
.hist-tab .pi { font-size: 0.75rem; }
.hist-tab:hover { color: #1e293b; }
.hist-tab.active {
  color: var(--crm-accent);
  font-weight: 600;
  border-bottom-color: var(--crm-accent);
}

/* ── Toolbar ──────────────────────────────────────────────────────────── */
.hist-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 12px;
  flex-shrink: 0;
}

.hist-pagesize {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 0.8125rem;
  color: #64748b;
}

.hist-select {
  height: 30px;
  padding: 0 24px 0 8px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background: #fff
    url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="%23707880" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>')
    no-repeat right 7px center;
  font-size: 0.8125rem;
  color: #374151;
  font-family: inherit;
  appearance: none;
  cursor: pointer;
}

.hist-toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.hist-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 12px;
  border: 1px solid var(--crm-accent);
  background: transparent;
  border-radius: 6px;
  font-size: 0.8125rem;
  font-weight: 600;
  font-family: inherit;
  color: var(--crm-accent);
  cursor: pointer;
  white-space: nowrap;
  transition:
    background 0.15s,
    color 0.15s;
}
.hist-btn:hover {
  border-color: var(--crm-accent-hover);
  color: var(--crm-accent-hover);
}

.hist-search {
  display: flex;
  align-items: center;
  gap: 7px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  padding: 0 10px;
  height: 30px;
  background: #fff;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.hist-search:focus-within {
  border-color: #93c5fd;
  box-shadow: 0 0 0 3px rgba(147, 197, 253, 0.25);
}
.hist-search-icon { font-size: 0.75rem; color: #9ca3af; }
.hist-search-input {
  width: 180px;
  border: none;
  outline: none;
  font-size: 0.8125rem;
  font-family: inherit;
  color: #111827;
  background: transparent;
}
.hist-search-input::placeholder { color: #9ca3af; }

/* ── Table ────────────────────────────────────────────────────────────── */
.hist-table-wrap {
  flex: 1;
  min-height: 0;
  overflow: auto;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  margin-bottom: 12px;
}

.hist-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.8125rem;
  line-height: 1.45;
  color: #334155;
  table-layout: auto;
}

.hist-table thead {
  position: sticky;
  top: 0;
  z-index: 1;
  background: #f8fafc;
}

.hist-table th {
  padding: 10px 14px;
  text-align: left;
  font-size: 0.6875rem;
  font-weight: 600;
  color: #475569;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-bottom: 1px solid #e2e8f0;
  white-space: nowrap;
}

.hist-table td {
  padding: 9px 14px;
  color: #334155;
  font-weight: 450;
  border-bottom: 1px solid #eef2f6;
  vertical-align: middle;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 220px;
}

/* Emphasise the first data column (the record's primary label) */
.hist-table tbody td:nth-child(2) {
  color: #0f172a;
  font-weight: 600;
}

.hist-table tbody tr:nth-child(even) td { background: #fcfdfe; }
.hist-table tbody tr:last-child td { border-bottom: none; }
.hist-table tbody tr:hover td { background: #f5f9ff !important; }

.td-truncate { max-width: 160px; }

.td-options {
  width: 72px;
  max-width: 72px;
  padding: 0 8px;
  text-align: center;
}

.td-meta {
  color: #94a3b8;
  font-size: 0.75rem;
}

.td-empty {
  text-align: center;
  padding: 3rem 1rem;
  color: #94a3b8;
  white-space: normal;
}

/* ── Options column ───────────────────────────────────────────────────── */
.th-options {
  width: 72px;
  max-width: 72px;
  padding: 0 8px;
}

.opts-actions {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.opts-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border: 1px solid transparent;
  background: transparent;
  border-radius: 6px;
  color: #94a3b8;
  cursor: pointer;
  font-size: 0.8125rem;
  transition: background 0.15s, color 0.15s, border-color 0.15s;
}

.opts-edit:hover {
  background: #eff6ff;
  border-color: #bfdbfe;
  color: var(--crm-accent);
}

.opts-unlink:hover {
  background: #fef2f2;
  border-color: #fecaca;
  color: #dc2626;
}

/* ── Badge ────────────────────────────────────────────────────────────── */
.badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 0.6875rem;
  font-weight: 600;
  letter-spacing: 0.2px;
  line-height: 1.4;
  white-space: nowrap;
}

/* ── Pagination ───────────────────────────────────────────────────────── */
.hist-pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  flex-shrink: 0;
}

.hist-range {
  font-size: 0.8125rem;
  color: #6b7280;
  white-space: nowrap;
}

.hist-pager {
  display: flex;
  align-items: center;
  gap: 2px;
}

.pg-btn {
  min-width: 32px;
  height: 30px;
  padding: 0 10px;
  border: none;
  background: transparent;
  border-radius: 5px;
  font-size: 0.8125rem;
  color: #6b7280;
  cursor: pointer;
  font-family: inherit;
  transition: background 0.15s, color 0.15s;
}
.pg-btn:hover:not(:disabled):not(.active) {
  background: #f1f5f9;
  color: #1e293b;
}
.pg-btn.active {
  background: var(--crm-accent);
  color: #fff;
  font-weight: 600;
  cursor: default;
}
.pg-btn:disabled { color: #d1d5db; cursor: default; }
</style>
