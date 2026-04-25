import { render, screen } from '@testing-library/react';
import KanbanColumn from './KanbanColumn';
import { DragDropContext } from '@hello-pangea/dnd';

describe('KanbanColumn Component', () => {
  const tasks = [{ _id: '1', title: 'Task 1', type: 'Bug', priority: 'High' }];

  it('renders column title and task count', () => {
    render(
      <DragDropContext onDragEnd={() => {}}>
        <KanbanColumn columnId="todo" title="To Do" tasks={tasks} onAddTask={() => {}} />
      </DragDropContext>
    );
    
    expect(screen.getByText('To Do')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('Task 1')).toBeInTheDocument();
  });
});
