
import { Allotment } from 'allotment';
import { TopMenu } from './TopMenu';
import { TabbedEditorPane } from './TabbedEditorPane';
import { ErrorBoundary } from '../ErrorBoundary';
import { ClassHierarchyPane } from '../hierarchy/ClassHierarchyPane';
import { PropertyHierarchyPane } from '../hierarchy/PropertyHierarchyPane';

export function WorkspaceShell() {
  return (
    <div className="app-root">
      <TopMenu />
      <div className="workspace-content">
        <Allotment>
          <Allotment.Pane preferredSize={250} minSize={150}>
            <div className="pane">
              <div className="pane-header">Class Hierarchy</div>
              <div className="pane-content">
                <ClassHierarchyPane />
              </div>
            </div>
          </Allotment.Pane>
          
          <Allotment.Pane minSize={400}>
            <Allotment vertical>
              <Allotment.Pane>
                <div className="pane">
                  <ErrorBoundary>
                    <TabbedEditorPane />
                  </ErrorBoundary>
                </div>
              </Allotment.Pane>
              <Allotment.Pane preferredSize={200} minSize={100}>
                <div className="pane">
                  <div className="pane-header">Validation</div>
                  <div className="pane-content">
                    <p>Validation results will appear here (TKT-031 placeholder)</p>
                  </div>
                </div>
              </Allotment.Pane>
            </Allotment>
          </Allotment.Pane>

          <Allotment.Pane preferredSize={250} minSize={150}>
            <div className="pane">
              <div className="pane-header">Property Explorer</div>
              <div className="pane-content">
                <PropertyHierarchyPane />
              </div>
            </div>
          </Allotment.Pane>
        </Allotment>
      </div>
    </div>
  );
}
