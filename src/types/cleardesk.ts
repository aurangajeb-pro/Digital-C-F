export type Lang = 'bn' | 'en';
export type Role = '' | 'importer' | 'cnf';
export type Screen =
  | 'language'
  | 'home'
  | 'login'
  | 'importer'
  | 'sent'
  | 'notifications'
  | 'cnf'
  | 'review';

export type ReviewTab =
  | 'documents'
  | 'verification'
  | 'compliance'
  | 'declaration'
  | 'report';

export type DocStage = 'collect' | 'later' | 'optional' | 'reference';

export type ShipmentState =
  | 'Draft'
  | 'Submitted'
  | 'Under review'
  | 'Action required'
  | 'Resubmitted'
  | 'Ready for declaration'
  | 'Internal review recorded';

export interface DocumentDef {
  name: string;
  by: string;
  stage: DocStage;
  condition: string;
  url: string;
}

export interface ProductDef {
  group: string;
  name: string;
  hs: string;
  extra: DocumentDef[];
  unverified?: boolean;
  custom?: boolean;
}

export interface PortDef {
  name: string;
  mode: string;
  doc: string;
  ref: string;
  live?: boolean;
}

export interface UploadedFile {
  name: string;
  type: string;
  size: number;
  uploadedAt: string;
  url?: string;
  sample?: boolean;
  correctedChecks?: string[];
  previewUnavailableAfterReload?: boolean;
}

export interface DocumentRequest {
  id: string;
  doc: string;
  note: string;
  evidence?: { en: string; bn: string };
  checkId?: string;
  closed: boolean;
  replaced: boolean;
  createdAt: string;
}

export interface CheckResult {
  outcome: 'ok' | 'bad';
  note: string;
  source: 'fixture' | 'officer';
  updatedAt?: string;
}

export interface CheckDefinition {
  id: string;
  type: 'verification' | 'compliance';
  title: [string, string];
  docs: string[];
  field: string;
  vals: string[];
  loc: string;
  bad: boolean;
  uncertain?: boolean;
  why: [string, string];
  difference: [string, string];
  judgment: [string, string];
  action: [string, string];
  rule?: [string, string];
  url?: string;
}

export interface Shipment {
  id: string;
  client: string;
  port: string;
  group: string;
  product: string;
  customGroup: string;
  customProduct: string;
  origin: string;
  payment: 'LC' | 'Contract';
  wood: boolean;
  bond: boolean;
  optional: string[];
  files: Record<string, UploadedFile>;
  requests: DocumentRequest[];
  checks: Record<string, CheckResult>;
  analyzed: boolean;
  state: ShipmentState;
  due: string;
  deadlines: Record<string, string>;
  demo: boolean;
  reviewed: boolean;
}

export interface NoticeItem {
  kind: 'request' | 'deadline';
  doc: string;
  due?: string;
  note?: string;
  evidence?: { en: string; bn: string };
  replaced?: boolean;
  checkId?: string;
  createdAt?: string;
}

export interface ReviewDraft {
  doc: string;
  note: string;
}

export interface ToastState {
  id: number;
  message: string;
  undoLabel?: string;
  onUndo?: () => void;
}

export interface ConfirmDialogState {
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
}

export interface PersistedAppState {
  lang: Lang | '';
  role: Role;
  loginTarget: 'importer' | 'cnf';
  screen: Screen;
  tab: ReviewTab;
  seq: number;
  shipments: Shipment[];
  draft: Shipment;
  currentId: string;
  reviewDrafts: Record<string, ReviewDraft>;
}
