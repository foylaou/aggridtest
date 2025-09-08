/**
 * 稽核資訊建議介面，用於定義稽核建議相關的資料結構。
 * 包含建議的各個屬性，例如 UUID、建議項目、具體建議、子建議、採納狀態、行動描述、各個期限的日期、處理情況、改進完成狀態、負責單位、預算描述、預算金額和備註。
 *
 * @interface AuditInfoSuggest
 * @member string uuid 唯一識別碼
 * @member string | null suggestItem 建議項目，可為 null
 * @member string | null suggest 具體建議，可為 null
 * @member string | null subSuggest 子建議，可為 null
 * @member string | null isAdopted 是否採納，可為 null
 * @member string | null actionDescription 行動描述，可為 null
 * @member string | null shortTermDate 短期期限，可為 null
 * @member string | null midTermDate 中期期限，可為 null
 * @member string | null longTermDate 長期期限，可為 null
 * @member string | null handlingSituation 處理情況，可為 null
 * @member string | null isImprovementCompleted 是否改進完成，可為 null
 * @member string | null responsibleUnit 負責單位，可為 null
 * @member string | null budgetDescription 預算描述，可為 null
 * @member string | null budgetAmount 預算金額，可為 null
 * @member string | null remarks 備註，可為 null
 *
 * @example
 * ```typescript
 * const auditSuggest: AuditInfoSuggest = {
 *   uuid: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
 *   suggestItem: '加強網路安全',
 *   suggest: '更新防火牆規則',
 *   subSuggest: '定期審查並更新防火牆規則，以應對新的安全威脅。',
 *   isAdopted: '是',
 *   actionDescription: '已更新防火牆規則並進行測試。',
 *   shortTermDate: '2024-01-31',
 *   midTermDate: '2024-07-31',
 *   longTermDate: '2025-01-31',
 *   handlingSituation: '已完成',
 *   isImprovementCompleted: '是',
 *   responsibleUnit: '資訊安全部門',
 *   budgetDescription: '防火牆規則更新及測試',
 *   budgetAmount: '50000',
 *   remarks: '定期追蹤防火牆日誌。'
 * };
 * ```
 */
export interface AuditInfoSuggest {
  uuid: string;
  suggestItem: string | null;
  suggest: string | null;
  subSuggest: string | null;
  isAdopted: boolean | null;
  actionDescription: string | null;
  shortTermDate: string | null;
  midTermDate: string | null;
  longTermDate: string | null;
  handlingSituation: string | null;
  isImprovementCompleted: boolean | null;
  responsibleUnit: string | null;
  budgetDescription:string|null;
  budgetAmount: string | null;
  remarks: string | null;
}

/**
 * 用於審計導入的資料結構。
 * 包含審計計畫的各項詳細資訊，如計畫編號、名稱、起止時間、預算、效益等。
 *
 * @interface AuditImportData
 * @member string Uuid 唯一識別碼
 * @member string | null planNo 計畫編號，可能為 null
 * @member string | null planeName 計畫名稱，可能為 null
 * @member string | null planeDesc 計畫描述，可能為 null
 * @member string | null startTime 計畫開始時間，可能為 null
 * @member string | null endTime 計畫結束時間，可能為 null
 * @member string | null budgetAmount 預算金額，可能為 null
 * @member string | null benefitAmount 效益金額，可能為 null
 * @member string | null benefitDescription 效益描述，可能為 null
 * @member string | null handlingSituation 處理情況，可能為 null
 * @member string | null improveTypeName 改進類型名稱，可能為 null
 * @member string | null responsibleUnit 負責單位，可能為 null
 * @member string | null createdByName 建立者名稱，可能為 null
 * @member string | null updatedByName 更新者名稱，可能為 null
 * @member string | null createdAt 建立時間，可能為 null
 * @member string | null updatedAt 更新時間，可能為 null
 */
export interface AuditImportData {
    uuid: string;
    planNo:string | null;
    planeName:string |null;
    planeDesc:string | null;
    startTime:string | null;
    endTime:string | null;
    budgetAmount:string | null;
    benefitAmount:string | null;
    benefitDescription:string | null;
    handlingSituation:string | null;
    improveTypeName:string | null;
    responsibleUnit:string | null;
    createdByName:string | null;
    updatedByName:string | null;
    createdAt:string | null;
    updatedAt:string | null;
}


export interface AuditSuggestData {
    uuid: string;
    suggestItem: string | null;
    suggest: string | null;
    subSuggest: string | null;
    isAdopted: boolean;
    actionDescription: string | null;
    shortTermDate: Date | null;
    midTermDate: Date | null;
    longTermDate: Date | null;
    handlingSituation: string | null;
    isImprovementCompleted: boolean;
    responsibleUnit: string | null;
    budgetDescription:string | null;
    budgetAmount: number | null;
    remarks: string | null;
}

// 新增督導資料的介面定義


// 更新 TimelineItem 介面以符合後端資料結構
export interface AuditDetailInfo {
  id: number;
  auditBasicId: number;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  createDate: string;
  enterTypeId: number;
  enterTypeName: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  pdfFile?: {
    uploader: string;
    uploadDate: string;
    filePath: string;
    fileName: string;
    fileId: number;
  } | null;
  excelFile?: {
    uploader: string;
    uploadDate: string;
    filePath: string;
    fileName: string;
    fileId: number;
  } | null;
  reportFileId?: number | null;
  reportFileName?: string | null;
  reportFileUrl?: string | null;
  suggestDataId?: number | null;
  createTime: string;
}



export interface BasicInfoData {
  id: number;
  factory: {
    id: number;
    name: string;
    code: string;
    company: {
      id: number;
      name: string;
    };
    industrialArea: {
      id: number;
      name: string;
    };
  };
  auditType: {
    id: number;
    name: string;
  } | null;
  auditCause: {
    id: number;
    name: string;
  } | null;
  accidentCause: Array<{
    id: number;
    name: string;
  }>;
  accidentDate: string | null;
  description: string;
  isWorkStopped: boolean;
  isPenalized: boolean;
  penaltyAmount: number | null;
  participateStatusVal: number;
  improveStatusVal: number;
  displayData: {
      industrialArea: string;
      company: string;
      factory: string;
      auditType: string;
      auditCause: string;
      incidentDatetime: string;
      accidentCause: string;
      isWorkStopped: string;
      isPenalized: string;
      participateStatusVal: string;
      improveStatusVal: string;
      incidentDescription: string;
      penaltyAmount: string;
  }
}

/**
 * 稽核類型回應介面，用於表示 API 回應的結構。
 * 包含操作是否成功、訊息以及稽核類型資料。
 *
 * @interface AuditTypeResponse
 * @member boolean success 表示 API 呼叫是否成功。
 * @member string message 包含 API 呼叫的回應訊息。
 * @member AuditType data 包含稽核類型資料。
 *
 * @example
 * ```typescript
 * {
 *   success: true,
 *   message: "成功取得稽核類型",
 *   data: {
 *     id: 1,
 *     name: "合規性稽核",
 *     child: "法規遵循"
 *   }
 * }
 * ```
 */
export interface AuditTypeResponse {
    success: boolean;
    message: string;
    data: AuditType;
}

/**
 * 稽核類型介面，定義了稽核類型的結構。
 *
 * @interface AuditType
 * @member number id 稽核類型的唯一識別碼。
 * @member string name 稽核類型的名稱。
 * @member string child 稽核類型的子類別或相關資訊。
 *
 * @example
 * ```typescript
 * {
 *   id: 1,
 *   name: "合規性稽核",
 *   child: "法規遵循"
 * }
 * ```
 */
export interface AuditType {
    id: number;
    name: string;
    child: string;
}
