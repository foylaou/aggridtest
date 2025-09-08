import React, {
    type JSX,
    StrictMode,
    useCallback,
    useEffect,
    useRef,
    useState,
    useMemo,
    useImperativeHandle,
    forwardRef
} from "react";
import {
    AllCommunityModule, type CellValueChangedEvent,
    type ColDef,

     type ITooltipParams,
    ModuleRegistry,

} from "ag-grid-enterprise";
import {AgGridReact, type CustomCellRendererProps} from "ag-grid-react";

import {AG_GRID_LOCALE_TW} from '@ag-grid-community/locale';

import {type GridApi, type GridReadyEvent, type ICellRendererParams} from "ag-grid-community";



import {Redo, Save, Undo, X} from "lucide-react";



import type {AuditInfoSuggest} from "./AuditTypes.ts";
import {ROCformatDateTools} from "./utils/Timetool.ts";



ModuleRegistry.registerModules([AllCommunityModule]);


interface AuditSuggestInfoProps {
    id: string;
    isEditMode: boolean;
    suggestData:AuditInfoSuggest[]
    setSuggestData: (data: AuditInfoSuggest[]) => void;

}

export interface SuggestResultRef {
    exportToExcel: () => void;
    api: GridApi | null;
}
interface EditData {
    uuid: string;
    field: keyof AuditInfoSuggest;
    newValue: string | boolean | Date | number;
    oldValue?: string | boolean | Date | number;
}


const SuggestResult = forwardRef<SuggestResultRef, AuditSuggestInfoProps>(
    function SuggestResult({
        id,
        isEditMode,
        suggestData,
        setSuggestData,
    }, ref): JSX.Element {

        // 狀態管理
        const [loading, setLoading] = useState<boolean>(true);
        const [filterText, setFilterText] = useState<string>('');
        const gridRef = useRef<AgGridReact>(null);
        const [isFilterActive, setIsFilterActive] = useState(false);
        const [editChanges, setEditChanges] = useState<EditData[]>([]);
        const [isForcewrite, setIsForcewrite] = useState<boolean>(false);
        const [gridApi, setGridApi] = useState<GridApi | null>(null);
        // Undo/Redo 狀態
        const [undoSize, setUndoSize] = useState(0);
        const [redoSize, setRedoSize] = useState(0);
        const onGridReady = useCallback((params: GridReadyEvent) => {
            setGridApi(params.api);
        }, []);
        // 主題設定


        const exportToExcel = useCallback(() => {
            if (!gridRef.current?.api) return;

            // 這裡實作你的匯出邏輯
            // 例如：使用 AG-Grid 的匯出功能
            gridRef.current.api.exportDataAsExcel({
                fileName: `audit-suggest-${id}.xlsx`,
                sheetName: '建議事項'
            });
        }, [id]);
        const Data:AuditInfoSuggest[] = [
        {
            uuid: "013f1776-404a-4b71-ace9-048be927608e",
            suggestItem: "高階管理層領導與承諾",
            suggest: "2.參考美國杜邦公司（PSRM）、艾克森石油公司（OIMS）、歐盟（英國） EI之High Level Frame PSM等之執行方式。",
            subSuggest: "",
            isAdopted: true,
            actionDescription: "同上",
            shortTermDate: "2017-12-30T00:00:00",
            midTermDate: "2026-03-10T16:00:00",
            longTermDate: "2027-09-21T00:00:00",
            handlingSituation: "1、依委員建議參考國際煉油石化企業推動PSM執行方式。",
            isImprovementCompleted: true,
            responsibleUnit: "製程安全組",
            budgetDescription: "(排序碼：2.02)",
            budgetAmount: null,
            remarks: "-"
        },
    ]
        // 暴露方法給外部組件
        useImperativeHandle(ref, () => ({
            exportToExcel,
            api: gridApi
        }), [exportToExcel,gridApi]);


        const fetchData = useCallback(async () => {
            try {
                setLoading(true);

                setSuggestData(Data || []);
                setEditChanges([]);
                setUndoSize(0);
                setRedoSize(0);
                console.log(suggestData)
                // 確保 AG-Grid 重新渲染
                if (gridRef.current?.api) {
                    gridRef.current.api.refreshCells();
                }
            } catch (error) {
                console.error("❌ Error fetching suggest data:", error);
                setSuggestData([]);
            } finally {
                setLoading(false);
            }
        }, [id, setSuggestData]);//

        // 只保留一個 useEffect
        useEffect(() => {
            void fetchData();
        }, [fetchData]);
        // 篩選器處理
        const handleFilterChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
            setFilterText(e.target.value);
        }, []);


        // 篩選：參採且未完成改善
        const AdoptedNotCompleted = useCallback(() => {
            if (!gridRef.current?.api) return;

            const api = gridRef.current.api;

            if (isFilterActive) {
                // 如果篩選已啟用，則清除所有篩選
                api.setFilterModel(null);
                setIsFilterActive(false);
            } else {
                // 如果篩選未啟用，則套用指定的篩選條件
                const filterModel = {
                    isAdopted: {values: ["true"]},
                    isImprovementCompleted: {values: ["false"]},
                };
                api.setFilterModel(filterModel);
                setIsFilterActive(true);
            }
        }, [isFilterActive]);


        // 🔧 Undo/Redo 操作
        const handleUndo = useCallback(() => {
            if (gridRef.current?.api) {
                gridRef.current.api.undoCellEditing();
            }
        }, []);

        const handleRedo = useCallback(() => {
            if (gridRef.current?.api) {
                gridRef.current.api.redoCellEditing();
            }
        }, []);

        // 🔧 儲存格值變更處理

        const onCellValueChanged = useCallback((params: CellValueChangedEvent) => {
            const {data, colDef, newValue, oldValue} = params;

            // 移除 debug log 和日期處理邏輯，讓 valueSetter 處理
              console.log('🔍 Cell Value Changed Debug:', {
                        field: colDef.field,
                        newValue: newValue,
                        newValueType: typeof newValue,
                        newValueConstructor: newValue?.constructor?.name,
                        oldValue: oldValue
                    });
            // 更新 Undo/Redo 狀態
            const newUndoSize = params.api.getCurrentUndoSize();
            const newRedoSize = params.api.getCurrentRedoSize();
            setUndoSize(newUndoSize);
            setRedoSize(newRedoSize);

            // 使用已經在 valueSetter 中處理過的值
            const processedValue = params.data[colDef.field!];

            if (isForcewrite) {
                // TODO: 實作立即保存邏輯
            } else {
                setEditChanges(prev => {
                    const existingIndex = prev.findIndex(
                        item => item.uuid === data.uuid && item.field === colDef.field
                    );

                    if (existingIndex >= 0) {
                        const updated = [...prev];
                        updated[existingIndex] = {
                            uuid: data.uuid,
                            field: colDef.field! as keyof AuditInfoSuggest,
                            newValue: processedValue, // 使用 valueSetter 處理過的值
                            oldValue: oldValue
                        };
                        return updated;
                    } else {
                        return [...prev, {
                            uuid: data.uuid,
                            field: colDef.field! as keyof AuditInfoSuggest,
                            newValue: processedValue, // 使用 valueSetter 處理過的值
                            oldValue: oldValue
                        }];
                    }
                });
            }
        }, [isForcewrite]);

        // 保存編輯的函數
        const handleSaveChanges =()=> {
            //todo
        }

        // 取消編輯的函數
        const handleCancelChanges  =()=> {
            //todo
        }

        // Quick filter 處理
        const quickFilterParser = useCallback((value: string): string[] => {
            return value.split(' ').filter(term => term.length > 0);
        }, []);

        // 🔧 是/否 Cell Renderer
        const YesNoRenderer = useCallback((props: CustomCellRendererProps) => {
            const text = props.value === true ? "是" : "否";
            return <span>{text}</span>;
        }, []);


        // 🔧 Column Definitions
        const colDefs = useMemo<ColDef<AuditInfoSuggest>[]>(() => [
            {
                field: "uuid",
                headerName: "uuid",
                hide: true
            },
            {
                field: "suggestItem",
                headerName: "建議種類"
            },
            {
                field: "suggest",
                headerName: "委員意見",
                tooltipValueGetter: (params: ITooltipParams) => {
                    return params.value;
                },
                cellRenderer: (params: ICellRendererParams) => {
                    const text = params.value || '';
                    return text.length > 50 ? text.substring(0, 50) + '...' : text;
                }
            },
            {
                field: "isAdopted",
                headerName: "是否參採",
                editable: isEditMode,
                cellRenderer: YesNoRenderer,
                cellEditor: 'agRichSelectCellEditor',
                cellEditorParams: {
                    cellRenderer: YesNoRenderer,
                    values: [true, false],
                },
                filter: 'agSetColumnFilter',
            },
            {
                field: "actionDescription",
                headerName: "執行/說明",
                editable: isEditMode,
                cellEditor: 'agLargeTextCellEditor',
                cellEditorPopup: true,
                cellEditorParams: {
                    maxLength: 1000
                }
            },
           {
                field: "shortTermDate",
                headerName: "短期計畫",
                editable: isEditMode,
                cellEditor: 'agDateCellEditor',
                cellEditorParams: isForcewrite ? {
                    includeTime: false,
                } : {
                    includeTime: false,
                    min: new Date().toISOString().split('T')[0],
                    max: new Date(Date.now() + 6 * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                },
                valueFormatter: (params) => {
                    return params.value ? ROCformatDateTools.formatDate(params.value) : "";
                }
            },
            {
                field: "midTermDate",
                headerName: "中期計畫",
                editable: isEditMode,
                cellEditor: 'agDateCellEditor',
                cellEditorParams: isForcewrite ? {
                    includeTime: false,
                } : {
                    includeTime: false,
                    min: new Date(Date.now() + 6 * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                    max: new Date(Date.now() + 2 * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                },
                valueFormatter: (params) => {
                    return params.value ? ROCformatDateTools.formatDate(params.value) : "";
                }
            },
            {
                field: "longTermDate",
                headerName: "長期計畫",
                editable: isEditMode,
                cellEditor: 'agDateCellEditor',
                cellEditorParams: isForcewrite ? {
                    includeTime: false,
                } : {
                    includeTime: false,
                    min: new Date(Date.now() + 2 * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                },
                valueFormatter: (params) => {
                    return params.value ? ROCformatDateTools.formatDate(params.value) : "";
                }
            },
            {
                field: "isImprovementCompleted",
                headerName: "是否完成改善？",
                editable: isEditMode,
                cellRenderer: YesNoRenderer,
                cellEditor: 'agRichSelectCellEditor',
                cellEditorParams: {
                    cellRenderer: YesNoRenderer,
                    values: [true, false],
                },
                filter: 'agSetColumnFilter',
            },
            {
                field: "handlingSituation",
                headerName: "進度說明",
                editable: isEditMode,
                cellEditor: 'agLargeTextCellEditor',
                cellEditorPopup: true,
                cellEditorParams: {
                    maxLength: 1000
                }
            },
            {
                field: "responsibleUnit",
                headerName: "負責單位/部門",
                editable: isEditMode,
            },
            {
                field: "budgetAmount",
                headerName: "預算",
                editable: isEditMode,
                cellEditor: 'agNumberCellEditor',
                cellEditorParams: {
                    precision: 0,
                    step: 1,
                    showStepperButtons: true
                }
            },
            {
                field: "budgetDescription",
                headerName: "說明",
                editable: isEditMode,
                cellEditor: 'agLargeTextCellEditor',
                cellEditorPopup: true,
                cellEditorParams: {
                    maxLength: 1000
                }
            },
            {
                field: "remarks",
                headerName: "備註",
                editable: isEditMode,
                cellEditor: 'agLargeTextCellEditor',
                cellEditorPopup: true,
                cellEditorParams: {
                    maxLength: 1000
                }
            }
        ], [isEditMode, isForcewrite, YesNoRenderer]);

        // 🔧 Default Column Definition
        const defaultColDef = useMemo<ColDef>(() => ({
            flex: 1,
            sortable: true,

            resizable: true,
            enableCellChangeFlash: true,
        }), []);

        // 檢查是否有變更需要保存
        const hasChanges = editChanges.length > 0 || undoSize > 0;


        return (
            <StrictMode>

                <div className="w-full">
                    <div className="mb-4 space-y-3">
                        {/* 第一行：搜尋框和篩選按鈕 */}
                        <div className="flex flex-wrap gap-3 justify-between items-center">
                            <input
                                className="input input-bordered w-full max-w-xs"
                                placeholder="搜尋..."
                                value={filterText}
                                onChange={handleFilterChange}
                            />
                            <button
                                className="btn btn-primary"
                                onClick={AdoptedNotCompleted}
                            >
                                {isFilterActive ? '取消篩選改善未完成項目' : '套用篩選改善未完成項目'}
                            </button>
                        </div>


                        {/* 第二行：編輯模式控制項 */}
                        {isEditMode && (
                            <div className="bg-base-200 p-3 rounded-lg min-h-[60px]">
                                <div className="flex items-center justify-between h-full">
                                    <div className="flex items-center gap-4">
                                        <h2 className="text-lg font-semibold text-primary">編輯模式</h2>
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="checkbox"
                                                className="toggle toggle-primary toggle-sm"
                                                checked={isForcewrite}
                                                onChange={() => setIsForcewrite(!isForcewrite)}
                                            />
                                            <span className="text-sm">強制寫入模式</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        {hasChanges && (
                                            <>
                                                <div className="btn-group">
                                                    <div className="indicator">
                                                        <span
                                                            className="indicator-item badge badge-xs badge-secondary">{undoSize}</span>
                                                        <button
                                                            className="btn btn-ghost btn-sm"
                                                            onClick={handleUndo}
                                                            disabled={undoSize === 0}
                                                            title={`復原 (${undoSize} 步可用)`}
                                                        >
                                                            <Undo className="w-4 h-4"/>
                                                        </button>
                                                    </div>
                                                    <div className="indicator">
                                                        <span
                                                            className="indicator-item badge badge-xs badge-secondary">{redoSize}</span>
                                                        <button
                                                            className="btn btn-ghost btn-sm"
                                                            onClick={handleRedo}
                                                            disabled={redoSize === 0}
                                                            title={`重做 (${redoSize} 步可用)`}
                                                        >
                                                            <Redo className="w-4 h-4"/>
                                                        </button>
                                                    </div>
                                                </div>
                                                <div className="divider divider-horizontal"></div>
                                                <button
                                                    className="btn btn-success btn-sm"
                                                    onClick={handleSaveChanges}
                                                    title="儲存所有變更"
                                                >
                                                    <Save className="w-4 h-4"/>
                                                    儲存
                                                </button>
                                                <button
                                                    className="btn btn-warning btn-sm"
                                                    onClick={handleCancelChanges}
                                                    title="取消所有變更並重新載入"
                                                >
                                                    <X className="w-4 h-4"/>
                                                    取消
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* AG-Grid */}
                    <div
                        className={'ag-theme-quartz'}
                        style={{
                            width: "100%",
                            height: "700px",
                            marginTop: "20px",
                            zIndex: 1,
                        }}
                    >
                        <AgGridReact
                            ref={gridRef}
                            onGridReady={onGridReady}
                            // Undo/Redo 設定
                            undoRedoCellEditing={true}
                            undoRedoCellEditingLimit={20}

                            // 基本設定
                            quickFilterText={filterText}
                            onCellValueChanged={onCellValueChanged}

                            // Undo/Redo 事件監聽
                            onUndoEnded={() => {
                                if (gridRef.current?.api) {
                                    setUndoSize(gridRef.current.api.getCurrentUndoSize());
                                    setRedoSize(gridRef.current.api.getCurrentRedoSize());
                                }
                            }}

                            onRedoEnded={() => {

                                if (gridRef.current?.api) {
                                    setUndoSize(gridRef.current.api.getCurrentUndoSize());
                                    setRedoSize(gridRef.current.api.getCurrentRedoSize());
                                }
                            }}
                            // 編輯設定
                            stopEditingWhenCellsLoseFocus={true}
                            singleClickEdit={isEditMode}
                            quickFilterParser={quickFilterParser}

                            // 資料和主題設定
                            localeText={AG_GRID_LOCALE_TW}
                            rowData={suggestData}
                            columnDefs={colDefs}
                            defaultColDef={defaultColDef}
                            animateRows={true}
                            pagination={true}
                            paginationPageSize={50}


                            // 載入狀態
                            overlayLoadingTemplate={
                                loading ? '<span class="ag-overlay-loading-center">資料載入中...</span>' : ''
                            }
                            overlayNoRowsTemplate={
                                !loading ? '<span class="ag-overlay-no-rows-center">無資料顯示</span>' : ''
                            }
                        />
                    </div>
                </div>
            </StrictMode>
        )
    }
)

export default SuggestResult;
