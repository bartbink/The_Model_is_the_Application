import { GraphContextEditor } from '../context/GraphContextEditor';
import { useEditorStore } from '../../core/state/useEditorStore';
import { ClassForm } from './ClassForm';
import { PropertyForm } from './PropertyForm';

export function FormPane() {
  const selection = useEditorStore((state) => state.selection);

  if (selection.type === 'class') {
    return <ClassForm iri={selection.iri} />;
  }

  if (selection.type === 'property') {
    return <PropertyForm iri={selection.iri} />;
  }

  return <GraphContextEditor />;
}
