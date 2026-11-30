import { useState } from 'react';
import { FormPane } from '../form/FormPane';
import { TurtleEditor } from '../editor/TurtleEditor';
import { ExpressGCanvas } from '../expressg/ExpressGCanvas';

export function TabbedEditorPane() {
  const [activeTab, setActiveTab] = useState('turtle');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="tabs-header">
        <div 
          className={`tab ${activeTab === 'context' ? 'active' : ''}`}
          onClick={() => setActiveTab('context')}
        >
          Form
        </div>
        <div 
          className={`tab ${activeTab === 'turtle' ? 'active' : ''}`}
          onClick={() => setActiveTab('turtle')}
        >
          Turtle
        </div>
        <div 
          className={`tab ${activeTab === 'expressg' ? 'active' : ''}`}
          onClick={() => setActiveTab('expressg')}
        >
          Express-G
        </div>
      </div>
      <div className="pane-content" style={{ flex: 1, backgroundColor: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>
        {activeTab === 'context' && (
          <FormPane />
        )}
        {activeTab === 'turtle' && (
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <TurtleEditor />
          </div>
        )}
        {activeTab === 'expressg' && (
          <div style={{ flex: 1, height: '100%' }}>
            <ExpressGCanvas />
          </div>
        )}
      </div>
    </div>
  );
}
