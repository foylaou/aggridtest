import React from 'react';
import { AlertTriangle, CheckCircle, XCircle } from 'lucide-react';


interface PreviewData {
    uuid: string;
    field: string;
    currentValue: string | boolean | Date | number | null;
    newValue: string | boolean | Date | number | null;
    oldValue?: string | boolean | Date | number | null;
}


interface PreviewDataComponentProps {
    previewData: PreviewData[];
    sessionId: string;
    isLoading?: boolean;
}

const PreviewDataComponent: React.FC<PreviewDataComponentProps> = ({
    previewData,
    sessionId,
    isLoading = false
}) => {
    // 欄位名稱對應表
    const fieldDisplayNames: Record<string, string> = {
        suggestItem: '建議種類',
        suggest: '委員意見',
        isAdopted: '是否參採',
        actionDescription: '執行/說明',
        shortTermDate: '短期計畫',
        midTermDate: '中期計畫',
        longTermDate: '長期計畫',
        isImprovementCompleted: '是否完成改善',
        handlingSituation: '進度說明',
        responsibleUnit: '負責單位/部門',
        budgetAmount: '預算',
        budgetDescription: '說明',
        remarks: '備註'
    };

    // 格式化值顯示
    const formatValue = (value: string | boolean | Date | number|null): string => {
        if (value === null || value === undefined) return '(空值)';
        if (typeof value === 'boolean') return value ? '是' : '否';
        if (value instanceof Date) return value.toLocaleDateString('zh-TW');
        return String(value);
    };

    // 檢查值是否有變化
    const hasValueChanged = (item: PreviewData): boolean => {
        return item.currentValue !== item.newValue;
    };

    // 按 UUID 分組預覽資料
    const groupedData = previewData.reduce((groups, item) => {
        if (!groups[item.uuid]) {
            groups[item.uuid] = [];
        }
        groups[item.uuid].push(item);
        return groups;
    }, {} as Record<string, PreviewData[]>);

    const totalChanges = previewData.filter(hasValueChanged).length;
    const totalRecords = Object.keys(groupedData).length;

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-8">
                <div className="loading loading-spinner loading-lg"></div>
                <span className="ml-3">正在準備預覽資料...</span>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* 摘要資訊 */}
            <div className="bg-base-200 rounded-lg p-4">
                <div className="flex items-center gap-3 mb-2">
                    <AlertTriangle className="w-5 h-5 text-warning" />
                    <h3 className="font-semibold text-base-content">變更摘要</h3>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm text-base-content">
                    <div>
                        <span className="text-base-content/70">影響記錄：</span>
                        <span className="font-medium ml-2">{totalRecords} 筆</span>
                    </div>
                    <div>
                        <span className="text-base-content/70">變更項目：</span>
                        <span className="font-medium ml-2">{totalChanges} 項</span>
                    </div>
                </div>
                <div className="mt-2 text-xs text-base-content/50">
                    Session ID: {sessionId}
                </div>
            </div>

            {/* 變更詳情 */}
            <div className="max-h-96 overflow-y-auto space-y-4">
                {Object.entries(groupedData).map(([uuid, items]) => {
                    const recordChanges = items.filter(hasValueChanged);

                    return (
                        <div key={uuid} className="border border-base-300 rounded-lg overflow-hidden text-base-content">
                            <div className="bg-base-200 px-4 py-2 flex items-center justify-between">
                                <div className="font-medium text-sm">
                                    記錄 ID: {uuid.substring(0, 8)}...
                                </div>
                                <div className="flex items-center gap-2">
                                    {recordChanges.length > 0 ? (
                                        <div className="flex items-center gap-1 text-warning">
                                            <XCircle className="w-4 h-4" />
                                            <span className="text-xs">{recordChanges.length} 項變更</span>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-1 text-success">
                                            <CheckCircle className="w-4 h-4" />
                                            <span className="text-xs">無變更</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="table table-zebra w-full table-xs">
                                    <thead>
                                        <tr>
                                            <th>欄位</th>
                                            <th>目前值</th>
                                            <th>新值</th>
                                            <th className="w-20">狀態</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {items.map((item, index) => (
                                            <tr key={index} className={hasValueChanged(item) ? 'bg-warning/5' : ''}>
                                                <td className="font-medium text-xs">
                                                    {fieldDisplayNames[item.field] || item.field}
                                                </td>
                                                <td className="text-xs max-w-32 truncate">
                                                    <span title={formatValue(item.currentValue)}>
                                                        {formatValue(item.currentValue)}
                                                    </span>
                                                </td>
                                                <td className="text-xs max-w-32 truncate">
                                                    <span
                                                        className={hasValueChanged(item) ? 'font-bold text-accent' : ''}
                                                        title={formatValue(item.newValue)}
                                                    >
                                                        {formatValue(item.newValue)}
                                                    </span>
                                                </td>
                                                <td>
                                                    {hasValueChanged(item) ? (
                                                        <span className="badge badge-warning badge-xs">變更</span>
                                                    ) : (
                                                        <span className="badge badge-ghost badge-xs">相同</span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    );
                })}
            </div>

            {previewData.length === 0 && (
                <div className="text-center py-8 text-base-content/50">
                    <XCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>沒有發現任何變更</p>
                </div>
            )}

            {/* 注意事項 */}
            {totalChanges > 0 && (
                <div className="bg-warning/10 border border-warning/20 rounded-lg p-3">
                    <div className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-warning mt-0.5 flex-shrink-0" />
                        <div className="text-xs text-warning-content">
                            <p className="font-medium mb-1">請注意：</p>
                            <ul className="space-y-0.5 text-xs">
                                <li>• 確認後的變更將無法復原</li>
                                <li>• 請仔細檢查每個變更項目</li>
                                <li>• 如有疑問請取消並重新檢查資料</li>
                            </ul>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PreviewDataComponent;
