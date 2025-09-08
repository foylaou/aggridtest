

import type { AuditInfoSuggest } from "./AuditTypes.ts";
import SuggestResult from "./test.tsx";
import {useState} from "react";
import { ModuleRegistry } from 'ag-grid-community';
import { RichSelectModule } from 'ag-grid-enterprise';


function App() {
        const [suggestData, setSuggestData] = useState<AuditInfoSuggest[]>([]);
ModuleRegistry.registerModules([ RichSelectModule ]);
    return (
        <>
            <SuggestResult id={""} isEditMode={true} suggestData={suggestData}
                           setSuggestData={setSuggestData} />
      </>
  )
}

export default App
