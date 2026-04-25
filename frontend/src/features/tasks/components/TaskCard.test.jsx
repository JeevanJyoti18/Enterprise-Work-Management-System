import { render, screen } from '@testing-library/react';
import TaskCard from './TaskCard';
import { DragDropContext, Droppable } from '@hello-pangea/dnd';

describe('TaskCard Component', () => {
  const task = { _id: '1', title: 'Fix bug', type: 'Bug', priority: 'High', assignee: { name: 'John' } };

  it('renders task details correctly', () => {
    render(
      <DragDropContext onDragEnd={() => {}}>
        <Droppable droppableId="col1">
          {(provided) => (
            <div ref={provided.innerRef} {...provided.droppableProps}>
              <TaskCard task={task} index={0} />
            </div>
          )}
        </Droppable>
      </DragDropContext>
    );
    
    expect(screen.getByText('Fix bug')).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();
    expect(screen.getByText('Bug')).toBeInTheDocument();
  });
});
